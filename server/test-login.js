require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function testLogin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');
        
        // Get all users
        const users = await User.find({}, 'name email role');
        console.log(`📊 Found ${users.length} users in database:`);
        users.forEach(u => console.log(`   - ${u.name} (${u.email}) [${u.role}]`));
        
        if (users.length === 0) {
            console.log('\n❌ No users found in database!');
            console.log('💡 You need to create users first via signup or seeder script');
            await mongoose.disconnect();
            process.exit(0);
        }
        
        // Test password verification for first user
        const testEmail = users[0].email;
        const testUser = await User.findOne({ email: testEmail });
        
        console.log(`\n🔍 Testing password for: ${testEmail}`);
        console.log(`   Password hash exists: ${!!testUser.password}`);
        console.log(`   Password hash length: ${testUser.password.length}`);
        console.log(`   Hash starts with: ${testUser.password.substring(0, 10)}...`);
        
        // Test common passwords
        const testPasswords = ['password', 'Password@123', 'User@123', 'Admin@123'];
        console.log('\n🔐 Testing common passwords:');
        for (const pwd of testPasswords) {
            const match = await testUser.matchPassword(pwd);
            console.log(`   "${pwd}": ${match ? '✅ MATCH' : '❌ no match'}`);
        }
        
        await mongoose.disconnect();
        console.log('\n✅ Test complete');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

testLogin();
