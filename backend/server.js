import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigins = [
  'http://localhost:3000',
  'https://asifos.vercel.app',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all in development
    }
  },
  credentials: true
}));

app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

connectDB();

// MongoDB Schemas
const TodoSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const PhaseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['android', 'iot', 'backend', 'study']
  },
  time: {
    type: Number,
    default: 0
  },
  isRunning: {
    type: Boolean,
    default: false
  },
  startTime: {
    type: Date,
    default: null
  },
  endTime: {
    type: Date,
    default: null
  },
  sessions: [{
    startTime: Date,
    endTime: Date,
    duration: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const PlanSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  date: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['android', 'iot', 'backend', 'study']
  },
  completed: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Models
const Todo = mongoose.model('Todo', TodoSchema);
const Phase = mongoose.model('Phase', PhaseSchema);
const Plan = mongoose.model('Plan', PlanSchema);

// ==================== ROUTES ====================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    environment: process.env.NODE_ENV
  });
});

// Get All Data (Combined endpoint for frontend)
app.get('/api/data', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    const allPhases = await Phase.find().sort({ createdAt: -1 });
    const plans = await Plan.find().sort({ date: 1 });

    // Group phases by category
    const categories = {
      android: allPhases.filter(p => p.category === 'android'),
      iot: allPhases.filter(p => p.category === 'iot'),
      backend: allPhases.filter(p => p.category === 'backend'),
      study: allPhases.filter(p => p.category === 'study')
    };

    res.json({
      success: true,
      data: {
        todos,
        categories,
        plans,
        lastSaved: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Save all data (for auto-save compatibility)
app.post('/api/data', async (req, res) => {
  try {
    res.json({ 
      success: true, 
      message: 'Data is auto-saved via individual endpoints' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== TODO ROUTES ====================

// Get all todos
app.get('/api/todos', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json({ success: true, todos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create todo
app.post('/api/todos', async (req, res) => {
  try {
    const todo = new Todo({
      text: req.body.text
    });
    await todo.save();
    res.json({ success: true, todo });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update todo
app.put('/api/todos/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!todo) {
      return res.status(404).json({ 
        success: false, 
        error: 'Todo not found' 
      });
    }
    
    res.json({ success: true, todo });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete todo
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    
    if (!todo) {
      return res.status(404).json({ 
        success: false, 
        error: 'Todo not found' 
      });
    }
    
    res.json({ success: true, message: 'Todo deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== PHASE ROUTES ====================

// Get phases by category
app.get('/api/categories/:category/phases', async (req, res) => {
  try {
    const phases = await Phase.find({ 
      category: req.params.category 
    }).sort({ createdAt: -1 });
    
    res.json({ success: true, phases });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create phase
app.post('/api/categories/:category/phases', async (req, res) => {
  try {
    const phase = new Phase({
      name: req.body.name,
      category: req.params.category
    });
    await phase.save();
    res.json({ success: true, phase });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update phase
app.put('/api/categories/:category/phases/:id', async (req, res) => {
  try {
    const phase = await Phase.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!phase) {
      return res.status(404).json({ 
        success: false, 
        error: 'Phase not found' 
      });
    }
    
    res.json({ success: true, phase });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete phase
app.delete('/api/categories/:category/phases/:id', async (req, res) => {
  try {
    const phase = await Phase.findByIdAndDelete(req.params.id);
    
    if (!phase) {
      return res.status(404).json({ 
        success: false, 
        error: 'Phase not found' 
      });
    }
    
    res.json({ success: true, message: 'Phase deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== PLAN ROUTES ====================

// Get all plans
app.get('/api/plans', async (req, res) => {
  try {
    const plans = await Plan.find().sort({ date: 1, createdAt: -1 });
    res.json({ success: true, plans });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create plan
app.post('/api/plans', async (req, res) => {
  try {
    const plan = new Plan(req.body);
    await plan.save();
    res.json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update plan
app.put('/api/plans/:id', async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!plan) {
      return res.status(404).json({ 
        success: false, 
        error: 'Plan not found' 
      });
    }
    
    res.json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete plan
app.delete('/api/plans/:id', async (req, res) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);
    
    if (!plan) {
      return res.status(404).json({ 
        success: false, 
        error: 'Plan not found' 
      });
    }
    
    res.json({ success: true, message: 'Plan deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ERROR HANDLING ====================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚀 AsifOS Backend Server Started');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
  console.log(`💚 Health: http://localhost:${PORT}/api/health`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});

// Graceful Shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await mongoose.connection.close();
  console.log('✅ MongoDB connection closed');
  process.exit(0);
});