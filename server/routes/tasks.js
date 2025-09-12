const express = require('express');
const Task = require('../models/TaskModel');
const User = require('../models/UserModel');
const Category = require('../models/CategoryModel');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');
const TaskModel = require('../models/TaskModel');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// @route   GET /api/tasks/my-tasks
// @desc    Get tasks created by the authenticated user (Client) or tasks assigned to the user (Provider)
// @access  Private
router.get('/my-tasks', async (req, res) => {
  try {
    const userId = req.user.userId;
    const currentRole = req.user.currentRole;

    if (!currentRole) {
      return res.status(400).json({ 
        success: false, 
        message: 'No active role selected. Please select a role first.' 
      });
    }

    let tasks;
    if (currentRole === 'client') {
      // For clients, get tasks they created
      tasks = await Task.find({ client: userId })
        .populate('category', 'name')
        .populate('client', 'name')
        .sort({ createdAt: -1 });
    } else if (currentRole === 'provider') {
      // For providers, get tasks assigned to them
      tasks = await Task.find({ provider: userId })
        .populate('category', 'name')
        .populate('client', 'name')
        .sort({ createdAt: -1 });
    }

    res.json({ success: true, tasks });
  } catch (error) {
    console.error('Error fetching my tasks:', error.stack);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching tasks',
      error: error.message 
    });
  }
});


// @route   GET /api/tasks/user-applications
// @desc    Get applications made by users
// @access  Private
router.get('/user-applications', async (req, res) => {
  try {
    const userId = req.user.userId;

    let tasks;
      // For clients, get tasks they created
    tasks = await Task.find({ 'applications.user': userId })
      .populate('category', 'name')
      .populate('client', 'name')
      // .sort({ createdAt: -1 });

      console.log(tasks);
      

    res.json({ success: true, applications:tasks });
  } catch (error) {
    console.error('Error fetching my tasks:', error.stack);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching tasks',
      error: error.message 
    });
  }
});

router.delete('/:id' ,async (req, res)=>{
  try{
    const response = await TaskModel.deleteOne({_id:req.params.id})
    return res.json(200).json(response) 
  }
  catch(e){
    console.log(e);
    return res.status(500).json({error:'Server error'})
  }
})

router.put("/update-application-status/:id", async(req ,res)=>{
  try{
    const {newStatus} = req.body
    console.log(newStatus);
    
    const response = await TaskModel.findOneAndUpdate({'applications._id':req.params.id})
    response.applications[0].status = newStatus
    const tmp = await response.save()
    return res.status(200).json(tmp)
  }
  catch(e){
    console.log(e);
    return res.status(500).json({error:'Server error'})
  }
})

router.delete('/remove-application/:id' ,async(req ,res)=>{
  try{
    const {id} = req.params
    const response = await TaskModel.findOne({'applications._id':id})
    // console.log(response);
    const tmp = response.applications.filter(app => app._id != id )
    // console.log(tmp);
    response.applications = tmp
    const t= await response.save()
    
    return res.status(200).json(t)
  }

  catch(e){
    console.log(e);
    return res.status(500).json({error:'Server error'})
  }
})


// @route   GET /api/tasks/available
// @desc    Get available tasks for providers to browse
// @access  Private (Provider)
// , authorizeRoles(['provider', 'approved_provider'])
router.get('/available', async (req, res) => {
  try {
    // Get tasks that are:
    // 1. Not assigned to any provider yet
    // 2. Status is 'pending'
    // 3. Not cancelled or completed
    const tasks = await Task.find({
      provider: { $exists: false },
      status: 'pending',
    })
      .populate('category', 'name')
      .populate('client', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, tasks });
  } catch (error) {
    console.error('Error fetching available tasks:', error);
    res.status(500).json({ success: false, message: 'Error fetching available tasks' });
  }
});

// @route   POST /api/tasks
// @desc    Create a new task (Client only)
// @access  Private (Client)
router.post('/', [authorizeRoles('client'), upload.array('attachments', 5)], async (req, res) => {
  try {
    console.log('📝 Creating new task with data:', req.body);
    
    // Get the uploaded file URLs
    const attachments = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];
    
    const {
      title,
      description,
      category,
      region,
      city,
      quarter,
      budgetMin,
      budgetMax,
      currency,
      preferredDate,
      urgency,
      clientId
    } = req.body;

    // Validate required fields
    if (!title || !description || !category || !region || !city || !quarter || !budgetMin || !budgetMax || !preferredDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
        received: { title, description, category, region, city, quarter, budgetMin, budgetMax, preferredDate }
      });
    }

    // Validate category exists and is active
    const validCategory = await Category.findOne({ _id: category, isActive: true });
    if (!validCategory) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or inactive category'
      });
    }

    // Validate budget range
    const minBudget = parseFloat(budgetMin);
    const maxBudget = parseFloat(budgetMax);
    if (minBudget >= maxBudget || minBudget < 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid budget range'
      });
    }

    // Create new task
    const newTask = new Task({
      title,
      description,
      category,
      client: clientId || req.user.userId,
      location: {
        region,
        city,
        quarter
      },
      budgetRange: {
        min: minBudget,
        max: maxBudget,
        currency: currency || 'XAF'
      },
      preferredDate: new Date(preferredDate),
      urgency: urgency || 'medium',
      images: attachments
    });

    await newTask.save();
    await newTask.populate([
      { path: 'category', select: 'name description' },
      { path: 'client', select: 'name profilePictureUrl location' }
    ]);

    console.log('✅ Task created successfully:', newTask._id);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: newTask
    });

  } catch (error) {
    console.error('❌ Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating task',
      error: error.message
    });
  }
});

// @route   GET /api/tasks
// @desc    Get tasks (filtered for providers) or user's tasks (for clients)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, region, city, urgency, status = 'open' } = req.query;
    
    let query = {};

    if (req.user.role === 'client') {
      // Clients see their own tasks
      query.client = req.user._id;
      if (status !== 'all') {
        query.status = status;
      }
    } else if (req.user.role === 'provider') {
      // Providers see open tasks in their categories and location
      query.status = 'open';
      query.category = { $in: req.user.categories };
      
      // Filter by provider's location (same region/city)
      if (req.user.location.region) {
        query['location.region'] = req.user.location.region;
      }
      if (req.user.location.city) {
        query['location.city'] = req.user.location.city;
      }
    }

    // Apply additional filters
    if (category) query.category = category;
    if (region) query['location.region'] = region;
    if (city) query['location.city'] = city;
    if (urgency) query.urgency = urgency;

    // Get total count for pagination
    const total = await Task.countDocuments(query);

    // Get tasks with pagination
    const tasks = await Task.find(query)
      .populate([
        { path: 'category', select: 'name description icon' },
        { path: 'client', select: 'name profilePictureUrl location ratings' },
        { path: 'selectedProvider', select: 'name profilePictureUrl ratings' },
        // { path: 'applications.provider', select: 'name profilePictureUrl ratings' }
      ])
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      tasks,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalTasks: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching tasks'
    });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get single task details
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate([
        { path: 'category', select: 'name description icon' },
        { path: 'client', select: 'name profilePictureUrl location ratings createdAt' },
        { path: 'selectedProvider', select: 'name profilePictureUrl ratings bio' },
        { path: 'applications.user', select: 'name profilePictureUrl ratings bio categories' }
      ]);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check permissions
    console.log("here: ",req.user);

    const isOwner = task.client._id.toString() === req.user.userId.toString();
    console.log("here: ",isOwner);
    // return 
    
    // const isApplicant = task.applications.some(app => 
    //   app.provider._id.toString() === req.user._id.toString()
    // );
    // const isSelectedProvider = task.selectedProvider && 
    //   task.selectedProvider._id.toString() === req.user._id.toString();

    // if (!isOwner && !isApplicant && !isSelectedProvider && req.user.role !== 'admin') {
    //   // For providers, check if task is in their categories
    //   if (req.user.role === 'provider') {
    //     const hasMatchingCategory = req.user.categories.some(cat => 
    //       cat.toString() === task.category._id.toString()
    //     );
    //     if (!hasMatchingCategory) {
    //       return res.status(403).json({
    //         success: false,
    //         message: 'Access denied'
    //       });
    //     }
    //   } else {
    //     return res.status(403).json({
    //       success: false,
    //       message: 'Access denied'
    //     });
    //   }
    // }

    res.json({
      success: true,
      task
    });

  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching task'
    });
  }
});

// @route   POST /api/tasks/:id/apply
// @desc    Apply to a task (Provider only)
// @access  Private (Provider)
// , authorizeRoles('provider')
router.post('/:id/apply', async (req, res) => {
  try {
    const { proposedPrice, message } = req.body;
    const taskId = req.params.id;

    if (!proposedPrice || proposedPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid proposed price'
      });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    if (task.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Task is no longer open for applications'
      });
    }

    // Check if provider's categories match task category
    // const hasMatchingCategory = req.user.categories.some(cat => 
    //   cat.toString() === task.category.toString()
    // );
    // if (!hasMatchingCategory) {
    //   return res.status(403).json({
    //     success: false,
    //     message: 'You cannot apply to tasks outside your service categories'
    //   });
    // }

    // cHECK IF USER WANTS TO APPLY TO HIS OWN TASK
    if (task.client.toString() == req.user.userId.toString() ) {
      return res.status(400).json({
        success: false,
        message: 'You cannot apply to your own tasks'
      });
    }

console.log(task);

    // Check if already applied
    const existingApplication = task.applications.find(app => 
      app.user.toString() === req.user.userId.toString()
    );
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this task'
      });
    }

    // Add application
    task.applications.push({
      user: req.user.userId,
      proposedPrice,
      message: message || '',
      appliedAt: new Date()
    });

    await task.save();
    // await task.populate( 'name profilePictureUrl ratings');

    res.json({
      success: true,
      message: 'Application submitted successfully',
      application: task.applications[task.applications.length - 1]
    });

  } catch (error) {
    console.error('Apply to task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error submitting application'
    });
  }
});

// @route   PUT /api/tasks/:id/select-provider
// @desc    Select a provider for the task (Client only)
// @access  Private (Client)
router.put('/:id/select-provider', authorizeRoles('client'), async (req, res) => {
  try {
    const { providerId } = req.body;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user owns the task
    if (task.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (task.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Task is no longer open'
      });
    }

    // Find the application
    const application = task.applications.find(app => 
      app.provider.toString() === providerId && app.status === 'pending'
    );
    if (!application) {
      return res.status(400).json({
        success: false,
        message: 'Provider application not found or already processed'
      });
    }

    // Update task
    task.selectedProvider = providerId;
    task.status = 'in_progress';
    
    // Update application statuses
    task.applications.forEach(app => {
      if (app.provider.toString() === providerId) {
        app.status = 'accepted';
      } else if (app.status === 'pending') {
        app.status = 'rejected';
      }
    });

    await task.save();
    await task.populate([
      { path: 'selectedProvider', select: 'name profilePictureUrl ratings bio' },
      { path: 'applications.provider', select: 'name profilePictureUrl' }
    ]);

    res.json({
      success: true,
      message: 'Provider selected successfully',
      task
    });

  } catch (error) {
    console.error('Select provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error selecting provider'
    });
  }
});

// @route   PUT /api/tasks/:id/complete
// @desc    Mark task as completed (Client or selected provider)
// @access  Private
router.put('/:id/complete', async (req, res) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check permissions
    const isClient = task.client.toString() === req.user._id.toString();
    const isSelectedProvider = task.selectedProvider && 
      task.selectedProvider.toString() === req.user._id.toString();

    if (!isClient && !isSelectedProvider) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (task.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Task is not in progress'
      });
    }

    task.status = 'completed';
    await task.save();

    res.json({
      success: true,
      message: 'Task marked as completed',
      task
    });

  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error completing task'
    });
  }
});

module.exports = router;
