require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function quickSeed() {
    try {
        // Connect
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
        
        // Check existing users
        const existingUsers = await User.find({}, 'email role');
        console.log(`\n📊 Current users: ${existingUsers.length}`);
        existingUsers.forEach(u => console.log(`   - ${u.email} [${u.role}]`));
        
        // Delete existing users
        await User.deleteMany({});
        console.log('\n🗑️  Cleared existing users');
        
        // Create new users
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@toysports.com',
            password: 'Admin@123',
            role: 'admin',
            phone: '9876543210',
            address: 'ToySports HQ, Admin Building'
        });
        console.log(`✅ Created admin: ${admin.email}`);
        
        const user = await User.create({
            name: 'Alex User',
            email: 'alex@example.com',
            password: 'User@123',
            role: 'user',
            phone: '1234567890',
            address: '123 Test Street'
        });
        console.log(`✅ Created user: ${user.email}`);
        
        // Verify passwords were hashed
        const testAdmin = await User.findOne({ email: 'admin@toysports.com' });
        console.log(`\n🔐 Admin password hash: ${testAdmin.password.substring(0, 20)}...`);
        console.log(`   Hash length: ${testAdmin.password.length} (should be 60 for bcrypt)`);
        
        // Test password matching
        const matchAdmin = await testAdmin.matchPassword('Admin@123');
        const matchUser = await (await User.findOne({ email: 'alex@example.com' })).matchPassword('User@123');
        console.log(`\n✅ Password verification test:`);
        console.log(`   Admin password matches: ${matchAdmin ? '✅ YES' : '❌ NO'}`);
        console.log(`   User password matches: ${matchUser ? '✅ YES' : '❌ NO'}`);
        
        await mongoose.disconnect();
        console.log('\n✅ Seeding complete! You can now login with:');
        console.log('   Email: admin@toysports.com | Password: Admin@123');
        console.log('   Email: alex@example.com | Password: User@123');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error);
        process.exit(1);
    }
}

quickSeed();
