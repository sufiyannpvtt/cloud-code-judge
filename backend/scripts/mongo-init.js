// MongoDB initialization script
db = db.getSiblingDB('cloud-code-judge');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['username', 'email', 'password'],
      properties: {
        username: { bsonType: 'string', minLength: 3, maxLength: 20 },
        email: { bsonType: 'string', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' },
        password: { bsonType: 'string', minLength: 6 },
        role: { enum: ['user', 'admin'] }
      }
    }
  }
});

db.createCollection('problems');
db.createCollection('submissions');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });
db.problems.createIndex({ difficulty: 1, isActive: 1 });
db.problems.createIndex({ tags: 1 });
db.submissions.createIndex({ userId: 1, problemId: 1 });
db.submissions.createIndex({ status: 1 });
db.submissions.createIndex({ submittedAt: -1 });

print('Database initialized successfully');
