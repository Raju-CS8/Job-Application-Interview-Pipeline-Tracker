const mongoose = require('mongoose');

let memoryServer = null;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_key_for_jest';

  const testUri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/trackhire_test';

  try {
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 3000 });
  } catch (_err) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
  }
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
});
