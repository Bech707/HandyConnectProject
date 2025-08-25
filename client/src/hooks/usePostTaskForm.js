import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ApiService from '../services/api';

export const usePostTaskForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    region: '',
    city: '',
    quarter: '',
    preferredDate: '',
    preferredTime: '',
    inspectionNeeded: false,
    budget: '',
    attachments: []
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [checkFormValidity, setCheckFormValidity] = useState(false);

  // Cities by region (simplified - would come from API)
  const citiesByRegion = {
    'Centre': ['Yaoundé', 'Mbalmayo', 'Obala', 'Mfou', 'Akonolinga'],
    'Littoral': ['Douala', 'Edea', 'Nkongsamba', 'Loum', 'Mbanga'],
    'West': ['Bafoussam', 'Dschang', 'Mbouda', 'Bandjoun', 'Foumban'],
    'Northwest': ['Bamenda', 'Kumbo', 'Wum', 'Ndop', 'Mbengwi'],
    'Southwest': ['Buea', 'Limbe', 'Kumba', 'Mamfe', 'Tiko'],
    'North': ['Garoua', 'Maroua', 'Ngaoundéré', 'Guider', 'Mokolo'],
    'Far North': ['Maroua', 'Kousseri', 'Mora', 'Yagoua', 'Kaélé'],
    'Adamawa': ['Ngaoundéré', 'Meiganga', 'Tibati', 'Banyo', 'Tignère'],
    'East': ['Bertoua', 'Batouri', 'Abong-Mbang', 'Yokadouma', 'Moloundou'],
    'South': ['Ebolowa', 'Kribi', 'Sangmélima', 'Ambam', 'Djoum']
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await ApiService.getCategories();
        if (response.categories) {
          setCategories(response.categories.map(cat => cat.name));
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setErrors(prev => ({
          ...prev,
          submit: 'Failed to load categories. Please try again.'
        }));
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    // Update cities when region changes
    if (formData.region) {
      setCities(citiesByRegion[formData.region] || []);
      setFormData(prev => ({ ...prev, city: '' })); // Reset city when region changes
    }
  }, [formData.region]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // Update form validity after input changes
    setTimeout(() => {
      const newErrors = {};
      if (!formData.title.trim()) newErrors.title = 'Title is required';
      if (!formData.category) newErrors.category = 'Category is required';
      if (!formData.description.trim()) newErrors.description = 'Description is required';
      if (!formData.region) newErrors.region = 'Region is required';
      if (!formData.city) newErrors.city = 'City is required';
      if (!formData.quarter.trim()) newErrors.quarter = 'Quarter is required';
      if (!formData.preferredDate) newErrors.preferredDate = 'Date is required';
      if (!formData.preferredTime) newErrors.preferredTime = 'Time is required';
      if (!formData.budget || isNaN(parseFloat(formData.budget))) {
        newErrors.budget = 'Valid budget amount is required';
      }
      
      setErrors(newErrors);
      setCheckFormValidity(Object.keys(newErrors).length === 0);
    }, 0);
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const compressImage = async (file) => {
    if (file.size <= 1000000) return file; // If less than 1MB, return as is

    return new Promise((resolve) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height && width > 800) {
          height = (height * 800) / width;
          width = 800;
        } else if (height > 800) {
          width = (width * 800) / height;
          height = 800;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };

      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!checkFormValidity) {
      console.log('Form validation failed:', errors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Compress and convert files to base64
      const processedFiles = await Promise.all(
        formData.attachments.slice(0, 5).map(async (file) => {
          const compressed = await compressImage(file);
          return {
            name: file.name,
            type: file.type,
            size: file.size,
            data: compressed
          };
        })
      );

      // Create FormData for the task
      const taskFormData = new FormData();

      // Add all basic fields
      taskFormData.append('title', formData.title.trim());
      taskFormData.append('description', formData.description.trim());
      taskFormData.append('category', formData.category);
      taskFormData.append('location.region', formData.region);
      taskFormData.append('location.city', formData.city);
      taskFormData.append('location.quarter', formData.quarter.trim());
      taskFormData.append('budgetRange.min', parseFloat(formData.budget) || 0);
      taskFormData.append('budgetRange.max', parseFloat(formData.budget) || 0);
      taskFormData.append('budgetRange.currency', 'XAF');
      taskFormData.append('preferredDate', new Date(`${formData.preferredDate}T${formData.preferredTime}`).toISOString());
      taskFormData.append('urgency', 'medium');
      taskFormData.append('client', user._id);
      taskFormData.append('status', 'open');

      // Handle file attachments (images)
      for (let i = 0; i < formData.attachments.length && i < 5; i++) {
        const file = formData.attachments[i];
        taskFormData.append('images', file);
      }

      console.log('🚀 Submitting task data...');
      
      const response = await ApiService.createTask(taskFormData);
      
      if (response.success && response.task) {
        console.log('✅ Task created successfully:', response.task);
        setShowSuccess(true);
        setTimeout(() => {
          navigate('/dashboard/bookings');
        }, 2000);
      } else {
        throw new Error(response.message || 'Failed to create task');
      }
      
    } catch (error) {
      console.error('❌ Error creating task:', error);
      console.error('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });
      setErrors({ submit: `Failed to create task: ${error.message}. Please try again.` });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.region) newErrors.region = 'Region is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.quarter.trim()) newErrors.quarter = 'Quarter is required';
    if (!formData.preferredDate) newErrors.preferredDate = 'Date is required';
    if (!formData.preferredTime) newErrors.preferredTime = 'Time is required';
    if (!formData.budget || isNaN(parseFloat(formData.budget))) {
      newErrors.budget = 'Valid budget amount is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return {
    formData,
    loading,
    errors,
    categories,
    cities,
    showSuccess,
    checkFormValidity,
    handleInputChange,
    handleFileUpload,
    removeAttachment,
    handleSubmit
  };
};
