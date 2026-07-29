const API_BASE = '/api';
const MOCK_STATE_KEY = 'kineticage_local_state';
const MOCK_TOKEN_PREFIX = 'mock-token:';

const getToken = () => localStorage.getItem('token');

const getLocalState = () => {
  try {
    return JSON.parse(localStorage.getItem(MOCK_STATE_KEY) || '{}');
  } catch {
    return {};
  }
};

const setLocalState = (state) => {
  localStorage.setItem(MOCK_STATE_KEY, JSON.stringify(state));
};

const createDefaultServices = () => [
  {
    _id: 'svc-1',
    name: 'Mobility Assessment',
    category: 'Assessment',
    durationMinutes: 45,
    price: 699,
    description: 'A gentle mobility assessment to understand your current movement patterns and goals.',
    isActive: true,
  },
  {
    _id: 'svc-2',
    name: 'Balance Training',
    category: 'Balance',
    durationMinutes: 60,
    price: 999,
    description: 'Improve your stability and confidence with guided balance exercises.',
    isActive: true,
  },
  {
    _id: 'svc-3',
    name: 'Gentle Strength Training',
    category: 'Strength',
    durationMinutes: 60,
    price: 899,
    description: 'Build gentle strength with low-impact exercises designed for seniors.',
    isActive: true,
  },
  {
    _id: 'svc-4',
    name: 'Flexibility Session',
    category: 'Flexibility',
    durationMinutes: 45,
    price: 759,
    description: 'Increase joint range of motion and comfort with guided stretching.',
    isActive: true,
  },
  {
    _id: 'svc-5',
    name: 'Post-Rehab Mobility',
    category: 'Recovery',
    durationMinutes: 60,
    price: 1199,
    description: 'Support your recovery with mobility work tailored to post-rehab needs.',
    isActive: true,
  },
  {
    _id: 'svc-6',
    name: 'Group Wellness Class',
    category: 'Group',
    durationMinutes: 90,
    price: 1299,
    description: 'Join a supportive group wellness class for strength, balance, and social energy.',
    isActive: true,
  },
];

const addMinutesToTime = (time, minutes) => {
  const [hours, mins] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours);
  date.setMinutes(mins + minutes);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

const createDefaultSlots = (services) => {
  const slots = [];
  const startTimes = ['09:00', '11:30', '14:00', '16:30'];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  services.forEach((service) => {
    for (let day = 0; day < 3; day += 1) {
      const slotDate = new Date(today);
      slotDate.setDate(today.getDate() + day);
      const dateString = slotDate.toISOString().split('T')[0];

      startTimes.forEach((startTime, index) => {
        const endTime = addMinutesToTime(startTime, service.durationMinutes);
        slots.push({
          _id: `slot-${service._id}-${dateString}-${index}`,
          service: service._id,
          date: dateString,
          startTime,
          endTime,
          capacity: 5,
          bookedCount: 0,
          isActive: true,
        });
      });
    }
  });

  return slots;
};

const initializeLocalState = () => {
  const state = getLocalState();
  const defaultState = {
    services: createDefaultServices(),
    slots: [],
    users: [],
    bookings: [],
    contact: [],
  };

  const merged = {
    ...defaultState,
    ...state,
  };

  if (!merged.slots || merged.slots.length === 0) {
    merged.slots = createDefaultSlots(merged.services);
  }

  setLocalState(merged);
  return merged;
};

const getMockUserFromToken = (token) => {
  if (!token || !token.startsWith(MOCK_TOKEN_PREFIX)) {
    return null;
  }

  const email = token.slice(MOCK_TOKEN_PREFIX.length);
  const state = getLocalState();
  return state.users.find((user) => user.email === email) || null;
};

const generateMockToken = (email) => `${MOCK_TOKEN_PREFIX}${email}`;

const formatMockBooking = (booking) => {
  const state = getLocalState();

  const service = state.services.find((item) => item._id === booking.service);
  const slot = state.slots.find((item) => item._id === booking.slot);
  const user = state.users.find((item) => item._id === booking.user);

  return {
    ...booking,
    service,
    slot,
    user: user ? { id: user._id, name: user.name, email: user.email, phone: user.phone } : null,
  };
};

const handleMockRequest = async (endpoint, options = {}) => {
  const state = initializeLocalState();
  const token = getToken();
  const currentUser = getMockUserFromToken(token);
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : null;

  if (endpoint.startsWith('/auth/register') && method === 'POST') {
    const { name, email, password, phone } = body;
    if (state.users.find((user) => user.email === email)) {
      throw new Error('Email already registered');
    }
    const newUser = {
      _id: `user-${Date.now()}`,
      name,
      email,
      password,
      phone,
    };
    state.users.push(newUser);
    setLocalState(state);

    const tokenValue = generateMockToken(email);
    return {
      success: true,
      data: {
        user: { id: newUser._id, name: newUser.name, email: newUser.email, phone: newUser.phone },
        token: tokenValue,
      },
    };
  }

  if (endpoint.startsWith('/auth/login') && method === 'POST') {
    const { email, password } = body;
    const user = state.users.find((item) => item.email === email && item.password === password);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    const tokenValue = generateMockToken(email);
    return {
      success: true,
      data: {
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
        token: tokenValue,
      },
    };
  }

  if (endpoint.startsWith('/auth/me') && method === 'GET') {
    if (!currentUser) {
      throw new Error('Authentication required');
    }
    return {
      success: true,
      data: { id: currentUser._id, name: currentUser.name, email: currentUser.email, phone: currentUser.phone },
    };
  }

  if (endpoint.startsWith('/services') && method === 'GET') {
    const parts = endpoint.split('/').filter(Boolean);
    if (parts.length === 2 && parts[1]) {
      const service = state.services.find((item) => item._id === parts[1]);
      if (!service) throw new Error('Service not found');
      return { success: true, data: service };
    }
    return { success: true, data: state.services };
  }

  if (endpoint.startsWith('/slots') && method === 'GET') {
    const [path, query] = endpoint.split('?');
    const params = new URLSearchParams(query || '');
    const serviceId = params.get('serviceId');
    if (path !== '/slots') {
      const slotId = path.split('/')[2];
      const slot = state.slots.find((item) => item._id === slotId);
      if (!slot) throw new Error('Slot not found');
      return { success: true, data: slot };
    }
    const filtered = state.slots.filter(
      (slot) => slot.isActive && slot.bookedCount < slot.capacity && (!serviceId || slot.service === serviceId)
    );
    return { success: true, data: filtered };
  }

  if (endpoint === '/bookings' && method === 'POST') {
    if (!currentUser) {
      throw new Error('Authentication required');
    }
    const { slotId, paymentMethod, notes } = body;
    const slot = state.slots.find((item) => item._id === slotId);
    if (!slot || !slot.isActive || slot.bookedCount >= slot.capacity) {
      throw new Error('This slot is no longer available');
    }
    const service = state.services.find((item) => item._id === slot.service);
    if (!service) {
      throw new Error('Service not available');
    }

    slot.bookedCount += 1;
    const booking = {
      _id: `booking-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      user: currentUser._id,
      service: service._id,
      slot: slot._id,
      paymentMethod,
      paymentStatus: paymentMethod === 'prepaid' ? 'paid' : 'pending',
      amount: service.price,
      notes,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    state.bookings.push(booking);
    setLocalState(state);
    return { success: true, data: formatMockBooking(booking) };
  }

  if (endpoint.startsWith('/bookings') && method === 'GET') {
    if (!currentUser) throw new Error('Authentication required');
    const query = endpoint.split('?')[1];
    const params = new URLSearchParams(query || '');
    const filter = params.get('filter');
    let results = state.bookings.filter((booking) => booking.user === currentUser._id);
    if (filter === 'upcoming') {
      results = results.filter((booking) => booking.status === 'confirmed' || booking.status === 'pending');
    } else if (filter === 'past') {
      results = results.filter((booking) => booking.status === 'cancelled' || booking.status === 'completed');
    }
    return { success: true, data: results.map(formatMockBooking) };
  }

  if (endpoint.startsWith('/bookings/') && endpoint.endsWith('/cancel') && method === 'PATCH') {
    if (!currentUser) throw new Error('Authentication required');
    const bookingId = endpoint.split('/')[2];
    const booking = state.bookings.find(
      (item) => item._id === bookingId && item.user === currentUser._id && ['pending', 'confirmed'].includes(item.status)
    );
    if (!booking) throw new Error('Booking not found or already cancelled');
    booking.status = 'cancelled';
    booking.cancelledAt = new Date().toISOString();
    if (booking.paymentMethod === 'prepaid' && booking.paymentStatus === 'paid') {
      booking.paymentStatus = 'refunded';
    }
    const slot = state.slots.find((item) => item._id === booking.slot);
    if (slot) {
      slot.bookedCount = Math.max(0, slot.bookedCount - 1);
    }
    setLocalState(state);
    return { success: true, data: formatMockBooking(booking), message: 'Booking cancelled successfully' };
  }

  if (endpoint === '/contact' && method === 'POST') {
    const { name, email, phone, subject, message } = body;
    const contact = {
      _id: `contact-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      email,
      phone,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };
    state.contact.push(contact);
    setLocalState(state);
    return { success: true, data: contact, message: 'Thank you for contacting KineticAge!' };
  }

  throw new Error('Offline mode cannot handle this request');
};

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const text = await response.text();
    let data = {};

    if (text) {
      try {
        data = JSON.parse(text);
      } catch (error) {
        throw new Error('Invalid JSON response from server');
      }
    }

    if (!response.ok) {
      throw new Error(data.message || response.statusText || 'Something went wrong');
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError || error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      return handleMockRequest(endpoint, options);
    }
    throw error;
  }
};

export const api = {
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    getMe: () => request('/auth/me'),
  },
  services: {
    getAll: () => request('/services'),
    getById: (id) => request(`/services/${id}`),
  },
  slots: {
    getAvailable: (serviceId) =>
      request(`/slots${serviceId ? `?serviceId=${serviceId}` : ''}`),
    getById: (id) => request(`/slots/${id}`),
  },
  bookings: {
    create: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
    getMine: (filter) =>
      request(`/bookings${filter ? `?filter=${filter}` : ''}`),
    getById: (id) => request(`/bookings/${id}`),
    cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
  },
  contact: {
    submit: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
  },
};
