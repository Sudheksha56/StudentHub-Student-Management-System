export const DEPARTMENTS = [
  'Computer Science',
  'Computer and Communication Engineering',
  'Information Technology',
  'Electronics',
  'Electrical',
  'Mechanical',
  'Civil',
];

export const ACADEMIC_YEARS = [
  { value: '1', label: 'Year 1' },
  { value: '2', label: 'Year 2' },
  { value: '3', label: 'Year 3' },
  { value: '4', label: 'Year 4' },
];

export const STATUS_OPTIONS = ['Active', 'Inactive'];

export const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #6366F1, #8B7CFF)',
  'linear-gradient(135deg, #0EA5E9, #6366F1)',
  'linear-gradient(135deg, #10B981, #0EA5E9)',
  'linear-gradient(135deg, #8B5CF6, #EC4899)',
  'linear-gradient(135deg, #F59E0B, #EF4444)',
  'linear-gradient(135deg, #14B8A6, #6366F1)',
];

export const SAMPLE_STUDENTS = [
  {
    id: 1,
    name: 'Arun Kumar',
    registerNumber: '26CC001',
    email: 'arun@gmail.com',
    department: 'Computer and Communication Engineering',
    year: '2',
    phone: '9876543210',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Priya Nair',
    registerNumber: '26CS014',
    email: 'priya.nair@studenthub.edu',
    department: 'Computer Science',
    year: '3',
    phone: '9845123670',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Karthik Raj',
    registerNumber: '26IT022',
    email: 'karthik.raj@studenthub.edu',
    department: 'Information Technology',
    year: '1',
    phone: '9789054321',
    status: 'Active',
  },
  {
    id: 4,
    name: 'Divya Sharma',
    registerNumber: '26EC009',
    email: 'divya.sharma@studenthub.edu',
    department: 'Electronics',
    year: '4',
    phone: '9654321890',
    status: 'Active',
  },
  {
    id: 5,
    name: 'Vikram Menon',
    registerNumber: '26EE017',
    email: 'vikram.menon@studenthub.edu',
    department: 'Electrical',
    year: '2',
    phone: '9543218765',
    status: 'Inactive',
  },
  {
    id: 6,
    name: 'Sneha Reddy',
    registerNumber: '26ME005',
    email: 'sneha.reddy@studenthub.edu',
    department: 'Mechanical',
    year: '3',
    phone: '9432109876',
    status: 'Active',
  },
  {
    id: 7,
    name: 'Rohan Iyer',
    registerNumber: '26CV011',
    email: 'rohan.iyer@studenthub.edu',
    department: 'Civil',
    year: '1',
    phone: '9321098765',
    status: 'Active',
  },
  {
    id: 8,
    name: 'Ananya Verma',
    registerNumber: '26CS031',
    email: 'ananya.verma@studenthub.edu',
    department: 'Computer Science',
    year: '4',
    phone: '9123456780',
    status: 'Active',
  },
];

export const DEFAULT_SETTINGS = {
  adminName: 'Administrator',
  institutionName: 'StudentHub College',
};

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarGradient(id = 0) {
  const index = Math.abs(Number(id) || 0) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[index];
}

export function formatYearLabel(year) {
  return `Year ${year}`;
}

export function formatCurrentDate() {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());
}
