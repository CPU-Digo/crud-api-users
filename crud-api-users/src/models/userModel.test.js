// users.test.js
const { getAllUsers, getUserById, createUser, updateUser, deleteUser } = require('./your-file');
const mysql = require('mysql2/promise');

// Mock the mysql2/promise module
jest.mock('mysql2/promise');

describe('Database Functions', () => {
  let mockConnection;
  
  beforeEach(() => {
    // Create a mock connection object
    mockConnection = {
      execute: jest.fn(),
      end: jest.fn()
    };
    
    // Mock the createConnection method to return our mock connection
    mysql.createConnection.mockResolvedValue(mockConnection);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllUsers', () => {
    it('should return all users', async () => {
      const mockUsers = [
        { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123456789' },
        { id: 2, name: 'Jane Doe', email: 'jane@example.com', phone: '987654321' }
      ];

      // Mock the execute method to return our test data
      mockConnection.execute.mockResolvedValue([mockUsers]);

      const users = await getAllUsers();

      expect(users).toEqual(mockUsers);
      expect(mysql.createConnection).toHaveBeenCalledTimes(1);
      expect(mockConnection.execute).toHaveBeenCalledWith('SELECT * FROM users');
      expect(mockConnection.end).toHaveBeenCalledTimes(1);
    });
  });

  describe('getUserById', () => {
    it('should return a user by ID', async () => {
      const mockUser = { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123456789' };
      
      mockConnection.execute.mockResolvedValue([[mockUser]]);

      const user = await getUserById(1);

      expect(user).toEqual(mockUser);
      expect(mockConnection.execute).toHaveBeenCalledWith('SELECT * FROM users WHERE id = ?', [1]);
    });

    it('should return undefined for non-existent user', async () => {
      mockConnection.execute.mockResolvedValue([[]]);

      const user = await getUserById(999);

      expect(user).toBeUndefined();
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const userData = {
        name: 'New User',
        email: 'new@example.com',
        phone: '555555555'
      };

      const mockResult = { insertId: 3 };
      mockConnection.execute.mockResolvedValue([mockResult]);

      const result = await createUser(userData);

      expect(result).toEqual({
        id: 3,
        ...userData
      });
      expect(mockConnection.execute).toHaveBeenCalledWith(
        'INSERT INTO users (name, email, phone) VALUES (?, ?, ?)',
        [userData.name, userData.email, userData.phone]
      );
    });
  });

  describe('updateUser', () => {
    it('should update a user', async () => {
      const updatedData = {
        name: 'Updated Name',
        email: 'updated@example.com',
        phone: '999999999'
      };

      await updateUser(1, updatedData);

      expect(mockConnection.execute).toHaveBeenCalledWith(
        'UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?',
        [updatedData.name, updatedData.email, updatedData.phone, 1]
      );
    });
  });

  describe('deleteUser', () => {
    it('should delete a user', async () => {
      await deleteUser(1);

      expect(mockConnection.execute).toHaveBeenCalledWith(
        'DELETE FROM users WHERE id = ?',
        [1]
      );
    });
  });
});