import React, { useState, useEffect } from 'react';
import { Plus, Check, Camera, Clock, Star, MapPin, AlertCircle, Upload, X } from 'lucide-react';
import { useChecklists } from '../hooks/useChecklists';
import { useAuth } from '../hooks/useAuth';

interface TaskChecklistProps {
  bookingId: string;
  isProvider?: boolean;
  onClose?: () => void;
}

export function TaskChecklist({ bookingId, isProvider = false, onClose }: TaskChecklistProps) {
  const { user } = useAuth();
  const { 
    checklists, 
    items, 
    completions, 
    createChecklist, 
    addChecklistItem, 
    completeTask, 
    uploadTaskPhoto,
    getChecklistForBooking,
    getItemsForChecklist,
    getCompletionsForItem,
    getChecklistProgress,
    getCleaningTaskTemplates
  } = useChecklists(user?.id, bookingId);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<{ [key: string]: File[] }>({});
  const [completionNotes, setCompletionNotes] = useState<{ [key: string]: string }>({});
  const [newChecklist, setNewChecklist] = useState({
    title: '',
    description: '',
    serviceType: 'House Cleaning',
    rooms: [] as string[],
    specialInstructions: ''
  });
  const [newTask, setNewTask] = useState({
    taskName: '',
    taskDescription: '',
    room: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    estimatedMinutes: 15
  });

  const checklist = getChecklistForBooking(bookingId);
  const checklistItems = checklist ? getItemsForChecklist(checklist.id) : [];
  const progress = checklist ? getChecklistProgress(checklist.id) : { total: 0, completed: 0, percentage: 0 };

  const roomOptions = [
    'Living Room', 'Kitchen', 'Bathroom', 'Bedroom', 'Dining Room', 
    'Office', 'Laundry Room', 'Garage', 'Basement', 'All Rooms'
  ];

  const handleCreateChecklist = async () => {
    if (!user || !newChecklist.title) return;

    const result = await createChecklist({
      booking_id: bookingId,
      client_id: user.id,
      title: newChecklist.title,
      description: newChecklist.description,
      service_type: newChecklist.serviceType,
      rooms: newChecklist.rooms,
      special_instructions: newChecklist.specialInstructions
    });

    if (result.data) {
      // Add template tasks based on service type
      const templates = getCleaningTaskTemplates();
      const templateTasks = templates[newChecklist.serviceType] || [];
      
      for (let i = 0; i < templateTasks.length; i++) {
        const task = templateTasks[i];
        await addChecklistItem({
          checklist_id: result.data.id,
          task_name: task.name,
          task_description: `${task.name} - Standard cleaning task`,
          room: task.room,
          priority: task.priority,
          estimated_minutes: task.minutes,
          order_index: i
        });
      }

      setShowCreateForm(false);
      setNewChecklist({
        title: '',
        description: '',
        serviceType: 'House Cleaning',
        rooms: [],
        specialInstructions: ''
      });
    }
  };

  const handleAddTask = async () => {
    if (!checklist || !newTask.taskName) return;

    const result = await addChecklistItem({
      checklist_id: checklist.id,
      task_name: newTask.taskName,
      task_description: newTask.taskDescription,
      room: newTask.room,
      priority: newTask.priority,
      estimated_minutes: newTask.estimatedMinutes,
      order_index: checklistItems.length
    });

    if (result.data) {
      setShowAddTask(false);
      setNewTask({
        taskName: '',
        taskDescription: '',
        room: '',
        priority: 'medium',
        estimatedMinutes: 15
      });
    }
  };

  const handleCompleteTask = async (itemId: string) => {
    if (!user) return;

    const photos = selectedPhotos[itemId] || [];
    const photoUrls: string[] = [];

    // Upload photos if any
    for (const photo of photos) {
      const result = await uploadTaskPhoto(photo, itemId);
      if (result.url) {
        photoUrls.push(result.url);
      }
    }

    const result = await completeTask(itemId, {
      completed_by: user.id,
      notes: completionNotes[itemId] || '',
      photo_urls: photoUrls
    });

    if (result.data) {
      // Clear form data
      setSelectedPhotos(prev => ({ ...prev, [itemId]: [] }));
      setCompletionNotes(prev => ({ ...prev, [itemId]: '' }));
    }
  };

  const handlePhotoSelect = (itemId: string, files: FileList | null) => {
    if (files) {
      const newPhotos = Array.from(files);
      setSelectedPhotos(prev => ({
        ...prev,
        [itemId]: [...(prev[itemId] || []), ...newPhotos]
      }));
    }
  };

  const removePhoto = (itemId: string, photoIndex: number) => {
    setSelectedPhotos(prev => ({
      ...prev,
      [itemId]: prev[itemId]?.filter((_, index) => index !== photoIndex) || []
    }));
  };

  const isTaskCompleted = (itemId: string) => {
    return getCompletionsForItem(itemId).length > 0;
  };

  const getTaskCompletion = (itemId: string) => {
    const completions = getCompletionsForItem(itemId);
    return completions[0]; // Get the latest completion
  };

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Task Checklist</h2>
            {checklist && (
              <div className="mt-2">
                <p className="text-gray-600">{checklist.title}</p>
                <div className="flex items-center mt-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {progress.completed}/{progress.total} completed
                  </span>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {!checklist && !isProvider && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Checklist
              </button>
            )}
            {checklist && !isProvider && (
              <button
                onClick={() => setShowAddTask(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </button>
            )}
            {onClose && (
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Create Checklist Form */}
        {showCreateForm && (
          <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Checklist</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Checklist Title *
                </label>
                <input
                  type="text"
                  value={newChecklist.title}
                  onChange={(e) => setNewChecklist({ ...newChecklist, title: e.target.value })}
                  placeholder="e.g., Deep House Cleaning"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Type
                </label>
                <select
                  value={newChecklist.serviceType}
                  onChange={(e) => setNewChecklist({ ...newChecklist, serviceType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="House Cleaning">House Cleaning</option>
                  <option value="Deep Cleaning">Deep Cleaning</option>
                  <option value="Office Cleaning">Office Cleaning</option>
                  <option value="Move-in/out Cleaning">Move-in/out Cleaning</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rooms to Clean
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {roomOptions.map(room => (
                    <label key={room} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newChecklist.rooms.includes(room)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewChecklist({
                              ...newChecklist,
                              rooms: [...newChecklist.rooms, room]
                            });
                          } else {
                            setNewChecklist({
                              ...newChecklist,
                              rooms: newChecklist.rooms.filter(r => r !== room)
                            });
                          }
                        }}
                        className="mr-2"
                      />
                      <span className="text-sm">{room}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Instructions
                </label>
                <textarea
                  value={newChecklist.specialInstructions}
                  onChange={(e) => setNewChecklist({ ...newChecklist, specialInstructions: e.target.value })}
                  placeholder="Any specific requirements or areas to focus on..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateChecklist}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  Create Checklist
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Task Form */}
        {showAddTask && (
          <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Task</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Name *
                  </label>
                  <input
                    type="text"
                    value={newTask.taskName}
                    onChange={(e) => setNewTask({ ...newTask, taskName: e.target.value })}
                    placeholder="e.g., Clean bathroom mirror"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room
                  </label>
                  <select
                    value={newTask.room}
                    onChange={(e) => setNewTask({ ...newTask, room: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select room</option>
                    {roomOptions.map(room => (
                      <option key={room} value={room}>{room}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Description
                </label>
                <textarea
                  value={newTask.taskDescription}
                  onChange={(e) => setNewTask({ ...newTask, taskDescription: e.target.value })}
                  placeholder="Detailed description of the task..."
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estimated Time (minutes)
                  </label>
                  <input
                    type="number"
                    value={newTask.estimatedMinutes}
                    onChange={(e) => setNewTask({ ...newTask, estimatedMinutes: parseInt(e.target.value) })}
                    min="5"
                    max="120"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddTask(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddTask}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
                >
                  Add Task
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Task List */}
        {checklist ? (
          <div className="space-y-4">
            {checklistItems.length > 0 ? (
              checklistItems.map((item) => {
                const isCompleted = isTaskCompleted(item.id);
                const completion = getTaskCompletion(item.id);
                const photos = selectedPhotos[item.id] || [];

                return (
                  <div key={item.id} className={`border rounded-lg p-4 ${
                    isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                            isCompleted 
                              ? 'bg-green-500 border-green-500' 
                              : 'border-gray-300'
                          }`}>
                            {isCompleted && <Check className="h-4 w-4 text-white" />}
                          </div>
                          <h3 className={`font-semibold ${
                            isCompleted ? 'text-green-800 line-through' : 'text-gray-900'
                          }`}>
                            {item.task_name}
                          </h3>
                          <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                            priorityColors[item.priority]
                          }`}>
                            {item.priority}
                          </span>
                        </div>

                        {item.task_description && (
                          <p className="text-gray-600 mb-2 ml-9">{item.task_description}</p>
                        )}

                        <div className="flex items-center text-sm text-gray-500 ml-9">
                          {item.room && (
                            <div className="flex items-center mr-4">
                              <MapPin className="h-4 w-4 mr-1" />
                              {item.room}
                            </div>
                          )}
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {item.estimated_minutes} min
                          </div>
                        </div>

                        {/* Completion Details */}
                        {isCompleted && completion && (
                          <div className="mt-3 ml-9 p-3 bg-green-100 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-green-800">
                                Completed by {completion.completed_by_profile?.name}
                              </span>
                              <span className="text-xs text-green-600">
                                {new Date(completion.completed_at).toLocaleString()}
                              </span>
                            </div>
                            {completion.notes && (
                              <p className="text-sm text-green-700 mb-2">{completion.notes}</p>
                            )}
                            {completion.photo_urls && completion.photo_urls.length > 0 && (
                              <div className="flex space-x-2">
                                {completion.photo_urls.map((url, index) => (
                                  <img
                                    key={index}
                                    src={url}
                                    alt={`Completion photo ${index + 1}`}
                                    className="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80"
                                    onClick={() => window.open(url, '_blank')}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Task Completion Form (for providers) */}
                        {!isCompleted && isProvider && (
                          <div className="mt-3 ml-9 p-3 bg-gray-50 rounded-lg">
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Completion Notes (Optional)
                                </label>
                                <textarea
                                  value={completionNotes[item.id] || ''}
                                  onChange={(e) => setCompletionNotes(prev => ({
                                    ...prev,
                                    [item.id]: e.target.value
                                  }))}
                                  placeholder="Any notes about completing this task..."
                                  rows={2}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Upload Photos (Optional)
                                </label>
                                <div className="flex items-center space-x-2">
                                  <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => handlePhotoSelect(item.id, e.target.files)}
                                    className="hidden"
                                    id={`photo-${item.id}`}
                                  />
                                  <label
                                    htmlFor={`photo-${item.id}`}
                                    className="flex items-center px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                                  >
                                    <Camera className="h-4 w-4 mr-2" />
                                    <span className="text-sm">Add Photos</span>
                                  </label>
                                </div>

                                {photos.length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {photos.map((photo, index) => (
                                      <div key={index} className="relative">
                                        <img
                                          src={URL.createObjectURL(photo)}
                                          alt={`Preview ${index + 1}`}
                                          className="w-16 h-16 object-cover rounded-lg"
                                        />
                                        <button
                                          onClick={() => removePhoto(item.id, index)}
                                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                                        >
                                          ×
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => handleCompleteTask(item.id)}
                                className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 flex items-center justify-center"
                              >
                                <Check className="h-4 w-4 mr-2" />
                                Mark as Completed
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks yet</h3>
                <p className="text-gray-600">
                  {isProvider 
                    ? 'The client hasn\'t added any tasks to this checklist yet.'
                    : 'Add tasks to create a detailed checklist for your service provider.'
                  }
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No checklist created</h3>
            <p className="text-gray-600 mb-6">
              {isProvider 
                ? 'The client hasn\'t created a checklist for this booking yet.'
                : 'Create a detailed checklist to help your service provider understand exactly what needs to be done.'
              }
            </p>
            {!isProvider && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 flex items-center mx-auto"
              >
                <Plus className="h-5 w-5 mr-2" />
                Create Checklist
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}