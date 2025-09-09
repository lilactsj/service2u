@@ .. @@
 import React, { useState } from 'react';
-import { Calendar, Clock, CreditCard, MapPin, User, X } from 'lucide-react';
+import { Calendar, Clock, CreditCard, MapPin, User, X, CheckCircle } from 'lucide-react';
+import { useBookings } from '../hooks/useBookings';
+import { useAuth } from '../hooks/useAuth';
 
 interface BookingFlowProps {
   service: any;
   onClose: () => void;
 }
 
 export function BookingFlow({ service, onClose }: BookingFlowProps) {
+  const { user } = useAuth();
+  const { createBooking, getAvailableSlots } = useBookings(user?.id);
   const [step, setStep] = useState(1);
+  const [availableSlots, setAvailableSlots] = useState([]);
+  const [selectedSlot, setSelectedSlot] = useState(null);
   const [bookingData, setBookingData] = useState({
     date: '',
     time: '',
     duration: 2,
     location: '',
     instructions: '',
     paymentMethod: 'card'
   });
 
+  const fetchAvailableSlots = async (date: string) => {
+    const { data } = await getAvailableSlots(service.id, date);
+    setAvailableSlots(data);
+  };
+
+  const handleDateChange = (date: string) => {
+    setBookingData({ ...bookingData, date });
+    fetchAvailableSlots(date);
+  };
+
+  const handleSlotSelect = (slot: any) => {
+    setSelectedSlot(slot);
+    setBookingData({ 
+      ...bookingData, 
+      time: slot.start_time,
+      duration: Math.ceil((new Date(`2000-01-01 ${slot.end_time}`) - new Date(`2000-01-01 ${slot.start_time}`)) / (1000 * 60 * 60))
+    });
+  };
+
+  const handleBookingSubmit = async () => {
+    if (!user) return;
+
+    const booking = {
+      client_id: user.id,
+      provider_id: service.id,
+      service_title: service.specificService || service.service,
+      service_description: service.description,
+      booking_date: bookingData.date,
+      booking_time: bookingData.time,
+      duration_hours: bookingData.duration,
+      total_amount: parseFloat(service.price.replace(/[^0-9.]/g, '')) * bookingData.duration,
+      location: bookingData.location,
+      special_instructions: bookingData.instructions,
+      payment_method: bookingData.paymentMethod,
+      status: 'pending'
+    };
+
+    const result = await createBooking(booking);
+    if (result.data) {
+      setStep(4); // Success step
+    }
+  };
+
   const totalCost = parseFloat(service.price.replace(/[^0-9.]/g, '')) * bookingData.duration;
 
   return (
     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
       <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
         <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
           <h2 className="text-2xl font-bold text-gray-900">
-            Book {service.name}
+            {step === 4 ? 'Booking Confirmed!' : `Book ${service.name}`}
           </h2>
           <button
             onClick={onClose}
             className="text-gray-500 hover:text-gray-700"
           >
             <X className="h-6 w-6" />
           </button>
         </div>
 
         <div className="p-6">
           {/* Progress Steps */}
-          <div className="flex items-center justify-between mb-8">
+          {step < 4 && (
+            <div className="flex items-center justify-between mb-8">
             {[1, 2, 3].map((stepNum) => (
               <div key={stepNum} className="flex items-center">
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                   step >= stepNum ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                 }`}>
                   {stepNum}
                 </div>
                 {stepNum < 3 && (
                   <div className={`w-16 h-1 mx-2 ${
                     step > stepNum ? 'bg-blue-600' : 'bg-gray-200'
                   }`} />
                 )}
               </div>
             ))}
           </div>
+          )}
 
           {/* Step 1: Date & Time */}
           {step === 1 && (
             <div className="space-y-6">
               <h3 className="text-xl font-semibold text-gray-900">Select Date & Time</h3>
               
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Preferred Date
                 </label>
                 <input
                   type="date"
                   value={bookingData.date}
-                  onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
+                  onChange={(e) => handleDateChange(e.target.value)}
                   min={new Date().toISOString().split('T')[0]}
                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                   required
                 />
               </div>
 
-              <div>
+              {bookingData.date && (
+                <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
-                  Preferred Time
+                  Available Time Slots
                 </label>
-                <input
-                  type="time"
-                  value={bookingData.time}
-                  onChange={(e) => setBookingData({...bookingData, time: e.target.value})}
-                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
-                  required
-                />
-              </div>
+                <div className="grid grid-cols-3 gap-3">
+                  {availableSlots.map((slot) => (
+                    <button
+                      key={slot.id}
+                      onClick={() => handleSlotSelect(slot)}
+                      className={`p-3 border rounded-lg text-center transition-colors ${
+                        selectedSlot?.id === slot.id
+                          ? 'border-blue-500 bg-blue-50 text-blue-700'
+                          : 'border-gray-300 hover:border-gray-400'
+                      }`}
+                    >
+                      <div className="font-medium">{slot.start_time}</div>
+                      <div className="text-sm text-gray-500">
+                        {Math.ceil((new Date(`2000-01-01 ${slot.end_time}`) - new Date(`2000-01-01 ${slot.start_time}`)) / (1000 * 60 * 60))}h
+                      </div>
+                    </button>
+                  ))}
+                </div>
+                {availableSlots.length === 0 && (
+                  <p className="text-gray-500 text-center py-4">
+                    No available slots for this date. Please select another date.
+                  </p>
+                )}
+              </div>
+              )}
 
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Duration (hours)
                 </label>
                 <select
                   value={bookingData.duration}
                   onChange={(e) => setBookingData({...bookingData, duration: parseInt(e.target.value)})}
                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                 >
                   <option value={1}>1 hour</option>
                   <option value={2}>2 hours</option>
                   <option value={3}>3 hours</option>
                   <option value={4}>4 hours</option>
                   <option value={6}>6 hours</option>
                   <option value={8}>8 hours (full day)</option>
                 </select>
               </div>
 
               <div className="flex justify-end">
                 <button
                   onClick={() => setStep(2)}
-                  disabled={!bookingData.date || !bookingData.time}
+                  disabled={!bookingData.date || !selectedSlot}
                   className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
                 >
                   Continue
                 </button>
               </div>
             </div>
           )}
 
           {/* Step 2: Location & Details */}
           {step === 2 && (
             <div className="space-y-6">
               <h3 className="text-xl font-semibold text-gray-900">Service Details</h3>
               
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Service Location
                 </label>
                 <input
                   type="text"
                   value={bookingData.location}
                   onChange={(e) => setBookingData({...bookingData, location: e.target.value})}
                   placeholder="Enter your address"
                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                   required
                 />
               </div>
 
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Special Instructions (Optional)
                 </label>
                 <textarea
                   value={bookingData.instructions}
                   onChange={(e) => setBookingData({...bookingData, instructions: e.target.value})}
                   placeholder="Any specific requirements or instructions..."
                   rows={3}
                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                 />
               </div>
 
               <div className="bg-gray-50 p-4 rounded-lg">
                 <h4 className="font-semibold text-gray-900 mb-2">Booking Summary</h4>
                 <div className="space-y-2 text-sm">
                   <div className="flex justify-between">
                     <span>Service:</span>
                     <span>{service.specificService || service.service}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Date:</span>
                     <span>{new Date(bookingData.date).toLocaleDateString()}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Time:</span>
-                    <span>{bookingData.time}</span>
+                    <span>{selectedSlot?.start_time} - {selectedSlot?.end_time}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Duration:</span>
                     <span>{bookingData.duration} hours</span>
                   </div>
                   <div className="flex justify-between font-semibold">
                     <span>Total Cost:</span>
                     <span>${totalCost.toFixed(2)}</span>
                   </div>
                 </div>
               </div>
 
               <div className="flex justify-between">
                 <button
                   onClick={() => setStep(1)}
                   className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
                 >
                   Back
                 </button>
                 <button
                   onClick={() => setStep(3)}
                   disabled={!bookingData.location}
                   className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
                 >
                   Continue
                 </button>
               </div>
             </div>
           )}
 
           {/* Step 3: Payment */}
           {step === 3 && (
             <div className="space-y-6">
               <h3 className="text-xl font-semibold text-gray-900">Payment Method</h3>
               
               <div className="space-y-4">
                 <div className="flex items-center">
                   <input
                     type="radio"
                     id="card"
                     name="payment"
                     value="card"
                     checked={bookingData.paymentMethod === 'card'}
                     onChange={(e) => setBookingData({...bookingData, paymentMethod: e.target.value})}
                     className="mr-3"
                   />
                   <label htmlFor="card" className="flex items-center">
                     <CreditCard className="h-5 w-5 mr-2" />
                     Credit/Debit Card
                   </label>
                 </div>
                 
                 <div className="flex items-center">
                   <input
                     type="radio"
                     id="tokens"
                     name="payment"
                     value="tokens"
                     checked={bookingData.paymentMethod === 'tokens'}
                     onChange={(e) => setBookingData({...bookingData, paymentMethod: e.target.value})}
                     className="mr-3"
                   />
                   <label htmlFor="tokens" className="flex items-center">
                     <span className="h-5 w-5 mr-2 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">S</span>
                     S2U Tokens (10% discount)
                   </label>
                 </div>
               </div>
 
               <div className="bg-blue-50 p-4 rounded-lg">
                 <h4 className="font-semibold text-blue-900 mb-2">Final Summary</h4>
                 <div className="space-y-2 text-sm text-blue-800">
                   <div className="flex justify-between">
                     <span>Subtotal:</span>
                     <span>${totalCost.toFixed(2)}</span>
                   </div>
                   {bookingData.paymentMethod === 'tokens' && (
                     <div className="flex justify-between text-green-600">
                       <span>Token Discount (10%):</span>
                       <span>-${(totalCost * 0.1).toFixed(2)}</span>
                     </div>
                   )}
                   <div className="flex justify-between font-semibold text-lg border-t border-blue-200 pt-2">
                     <span>Total:</span>
                     <span>${(bookingData.paymentMethod === 'tokens' ? totalCost * 0.9 : totalCost).toFixed(2)}</span>
                   </div>
                 </div>
               </div>
 
               <div className="flex justify-between">
                 <button
                   onClick={() => setStep(2)}
                   className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
                 >
                   Back
                 </button>
                 <button
-                  onClick={() => alert('Booking confirmed! You will receive a confirmation email shortly.')}
+                  onClick={handleBookingSubmit}
                   className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
                 >
                   Confirm Booking
                 </button>
               </div>
             </div>
           )}
+
+          {/* Step 4: Success */}
+          {step === 4 && (
+            <div className="text-center space-y-6">
+              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
+                <CheckCircle className="h-10 w-10 text-green-600" />
+              </div>
+              
+              <div>
+                <h3 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h3>
+                <p className="text-gray-600">
+                  Your booking request has been sent to {service.name}. 
+                  You'll receive a confirmation once they accept.
+                </p>
+              </div>
+
+              <div className="bg-gray-50 p-4 rounded-lg text-left">
+                <h4 className="font-semibold text-gray-900 mb-2">Booking Details</h4>
+                <div className="space-y-1 text-sm text-gray-600">
+                  <p><strong>Service:</strong> {service.specificService || service.service}</p>
+                  <p><strong>Provider:</strong> {service.name}</p>
+                  <p><strong>Date:</strong> {new Date(bookingData.date).toLocaleDateString()}</p>
+                  <p><strong>Time:</strong> {selectedSlot?.start_time} - {selectedSlot?.end_time}</p>
+                  <p><strong>Location:</strong> {bookingData.location}</p>
+                  <p><strong>Total:</strong> ${(bookingData.paymentMethod === 'tokens' ? totalCost * 0.9 : totalCost).toFixed(2)}</p>
+                </div>
+              </div>

+              <div className="space-y-3">
+                <button
+                  onClick={onClose}
+                  className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
+                >
+                  Done
+                </button>
+                <p className="text-sm text-gray-500">
+                  You can track your booking status in your profile dashboard.
+                </p>
+              </div>
+            </div>
+          )}
         </div>
       </div>
     </div>
   );
 }