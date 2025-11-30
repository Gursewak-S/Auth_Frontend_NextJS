/**
 * Users API service for infinite scroll table
 * Following coding rules: camelCase, double quotes, semicolons, proper typing
 */

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  googleId?: string;
  createdAt: string;
  status: "active" | "inactive" | "pending";
}

export interface UsersApiParams {
  offset?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface UsersApiResponse {
  data: {
    data: User[];
    total: number;
    hasMore: boolean;
  };
  success: boolean;
  message: string;
}

// Mock data generator for demonstration
const generateMockUsers = (count: number, startId: number = 1): User[] => {
  const statuses: User["status"][] = ["active", "inactive", "pending"];
  const domains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "company.com"];
  
  return Array.from({ length: count }, (_, index) => {
    const id = startId + index;
    const firstName = `User${id}`;
    const lastName = `Test${id}`;
    const domain = domains[Math.floor(Math.random() * domains.length)];
    
    return {
      id,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`,
      googleId: Math.random() > 0.7 ? `google_${id}_${Date.now()}` : undefined,
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      status: statuses[Math.floor(Math.random() * statuses.length)],
    };
  });
};

// Generate a large dataset for demonstration
const MOCK_USERS = generateMockUsers(500);

/**
 * Simulate API call with filtering and search
 */
export const fetchUsers = async (params: UsersApiParams): Promise<UsersApiResponse> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
  
  const {
    offset = 0,
    limit = 20,
    search = "",
    status = ""
  } = params;

  // Filter users based on search and filters
  let filteredUsers = MOCK_USERS;

  // Search filter
  if (search) {
    const searchLower = search.toLowerCase();
    filteredUsers = filteredUsers.filter(user =>
      user.name.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower)
    );
  }

  // Status filter
  if (status && status !== "all") {
    filteredUsers = filteredUsers.filter(user => user.status === status);
  }

  // Pagination
  const startIndex = offset;
  const endIndex = startIndex + limit;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
  const hasMore = endIndex < filteredUsers.length;

  return {
    data: {
      data: paginatedUsers,
      total: filteredUsers.length,
      hasMore,
    },
    success: true,
    message: "Users fetched successfully",
  };
};

/**
 * Get status options for filter dropdown
 */
export const getStatusOptions = () => [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "✅ Active" },
  { value: "inactive", label: "❌ Inactive" },
  { value: "pending", label: "⏳ Pending" },
];
