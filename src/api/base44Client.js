import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

const isMockMode = !appId || appId === 'your_app_id_here' || appId === 'null' || appId === 'undefined';

const createMockClient = () => {
  const getLocalStorage = (key, defaultVal) => {
    try {
      const val = localStorage.getItem(`mock_base44_${key}`);
      return val ? JSON.parse(val) : defaultVal;
    } catch {
      return defaultVal;
    }
  };

  const setLocalStorage = (key, val) => {
    try {
      localStorage.setItem(`mock_base44_${key}`, JSON.stringify(val));
    } catch (e) {
      console.error(e);
    }
  };

  // Pre-populate mock data if empty
  if (!getLocalStorage('initialized', false)) {
    const initialProfiles = [
      {
        id: 'mock-profile-1',
        display_name: 'יעקב כהן',
        role: 'parent',
        city: 'תל אביב',
        neighborhood: 'רוטשילד',
        bio: 'מחפש פעילות ספורט או מוזיקה לילדים שלי אחר הצהריים.',
        phone: '050-1112222',
        user_email: 'parent@example.com',
        kids_count: 2,
        kids_ages: '5, 8',
        created_date: new Date().toISOString()
      },
      {
        id: 'mock-profile-2',
        display_name: 'שרה לוי',
        role: 'volunteer',
        city: 'תל אביב',
        neighborhood: 'דיזנגוף',
        bio: 'סטודנטית לחינוך, אשמח לעזור במוזיקה ואמנות.',
        phone: '052-3334444',
        user_email: 'volunteer@example.com',
        age: 23,
        gender: 'נקבה',
        background: 'סטודנטית לחינוך לגיל הרך',
        skills: ['music', 'art'],
        created_date: new Date().toISOString()
      }
    ];

    const initialRequests = [
      {
        id: 'mock-request-1',
        parent_email: 'parent@example.com',
        parent_name: 'יעקב כהן',
        activity_type: 'sports',
        description: 'משחק כדורגל בפארק לילד בן 8',
        kids_count: 1,
        age_range_min: 7,
        age_range_max: 9,
        preferred_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        preferred_time: '16:00 - 18:00',
        location_type: 'public_space',
        neighborhood: 'פארק הירקון',
        city: 'תל אביב',
        urgency: 'medium',
        status: 'pending',
        created_date: new Date().toISOString()
      },
      {
        id: 'mock-request-2',
        parent_email: 'parent@example.com',
        parent_name: 'יעקב כהן',
        activity_type: 'music',
        description: 'שיעור גיטרה בסיסי לילדה בת 5',
        kids_count: 1,
        age_range_min: 4,
        age_range_max: 6,
        preferred_date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
        preferred_time: '17:00 - 18:00',
        location_type: 'my_house',
        neighborhood: 'רוטשילד',
        city: 'תל אביב',
        urgency: 'low',
        status: 'pending',
        created_date: new Date().toISOString()
      }
    ];

    setLocalStorage('UserProfile', initialProfiles);
    setLocalStorage('ActivityRequest', initialRequests);
    setLocalStorage('Application', []);
    setLocalStorage('Review', []);
    setLocalStorage('initialized', true);
  }

  const generateId = () => 'mock-id-' + Math.random().toString(36).substr(2, 9);

  const createEntityInterface = (entityName) => {
    return {
      list: async () => {
        return getLocalStorage(entityName, []);
      },
      filter: async (filters = {}, sort, limit) => {
        let items = getLocalStorage(entityName, []);
        
        // Apply filters
        items = items.filter(item => {
          for (const key in filters) {
            if (filters[key] !== undefined && item[key] !== filters[key]) {
              // If it's a list check or partial check:
              if (Array.isArray(item[key]) && item[key].includes(filters[key])) {
                continue;
              }
              return false;
            }
          }
          return true;
        });

        // Apply sort
        if (sort) {
          const isDesc = sort.startsWith('-');
          const field = isDesc ? sort.substring(1) : sort;
          items.sort((a, b) => {
            const valA = a[field] ?? '';
            const valB = b[field] ?? '';
            if (valA < valB) return isDesc ? 1 : -1;
            if (valA > valB) return isDesc ? -1 : 1;
            return 0;
          });
        }

        // Apply limit
        if (limit) {
          items = items.slice(0, limit);
        }

        return items;
      },
      create: async (data) => {
        const items = getLocalStorage(entityName, []);
        const newItem = {
          id: generateId(),
          ...data,
          created_date: new Date().toISOString()
        };
        items.push(newItem);
        setLocalStorage(entityName, items);
        return newItem;
      },
      update: async (id, data) => {
        const items = getLocalStorage(entityName, []);
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
          items[index] = { ...items[index], ...data };
          setLocalStorage(entityName, items);
          return items[index];
        }
        throw new Error(`${entityName} with id ${id} not found`);
      },
      delete: async (id) => {
        const items = getLocalStorage(entityName, []);
        const filtered = items.filter(item => item.id !== id);
        setLocalStorage(entityName, filtered);
        return { success: true };
      }
    };
  };

  const getMockCurrentUser = () => {
    return getLocalStorage('currentUser', {
      id: 'mock-user-id',
      email: 'volunteer@example.com',
      name: 'שרה לוי',
      picture: ''
    });
  };

  return {
    isMock: true,
    auth: {
      me: async () => {
        return getMockCurrentUser();
      },
      logout: async (redirectUrl) => {
        console.log('Mock Logout, redirecting to:', redirectUrl);
        setLocalStorage('currentUser', null);
        if (redirectUrl) {
          window.location.href = redirectUrl;
        } else {
          window.location.reload();
        }
      },
      redirectToLogin: async (redirectUrl) => {
        console.log('Mock Redirect to Login, redirecting to:', redirectUrl);
        let choice = prompt("בחר משתמש להתחברות (בחר מספר):\n1. מתנדב (volunteer@example.com)\n2. הורה (parent@example.com)");
        let nextUser = { id: 'mock-user-id', email: 'volunteer@example.com', name: 'שרה לוי' };
        if (choice === '2') {
          nextUser = { id: 'mock-user-parent', email: 'parent@example.com', name: 'יעקב כהן' };
        }
        setLocalStorage('currentUser', nextUser);
        window.location.href = redirectUrl || '/';
      }
    },
    entities: {
      UserProfile: createEntityInterface('UserProfile'),
      ActivityRequest: createEntityInterface('ActivityRequest'),
      Application: createEntityInterface('Application'),
      Review: createEntityInterface('Review')
    }
  };
};

//Create a client with authentication required or fallback mock
export const base44 = isMockMode
  ? createMockClient()
  : createClient({
      appId,
      token,
      functionsVersion,
      serverUrl: '',
      requiresAuth: false,
      appBaseUrl
    });
