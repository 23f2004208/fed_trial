import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';
import DCA from './models/DCA.js';
import Case from './models/Case.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await DCA.deleteMany({});
    await Case.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Admin User
    const admin = await User.create({
      email: 'admin@fedex.com',
      password: 'admin123',
      name: 'FedEx Admin',
      role: 'admin'
    });
    console.log('✅ Admin user created');

    // Create DCAs
    const dcas = await DCA.create([
      {
        name: 'Stellar Recovery Services',
        contactPerson: 'John Smith',
        email: 'john@stellar.com',
        phone: '+1-555-0101',
        location: 'Memphis, TN',
        performanceRating: 4.5,
        totalAssignedCases: 45,
        totalRecoveredCases: 32,
        totalRecoveredAmount: 125000
      },
      {
        name: 'Premier Collections Inc',
        contactPerson: 'Sarah Johnson',
        email: 'sarah@premier.com',
        phone: '+1-555-0102',
        location: 'Atlanta, GA',
        performanceRating: 4.2,
        totalAssignedCases: 38,
        totalRecoveredCases: 25,
        totalRecoveredAmount: 98000
      },
      {
        name: 'Elite Debt Solutions',
        contactPerson: 'Mike Davis',
        email: 'mike@elite.com',
        phone: '+1-555-0103',
        location: 'Dallas, TX',
        performanceRating: 4.7,
        totalAssignedCases: 52,
        totalRecoveredCases: 41,
        totalRecoveredAmount: 156000
      },
      {
        name: 'Rapid Recovery Group',
        contactPerson: 'Lisa Anderson',
        email: 'lisa@rapid.com',
        phone: '+1-555-0104',
        location: 'Chicago, IL',
        performanceRating: 3.9,
        totalAssignedCases: 29,
        totalRecoveredCases: 18,
        totalRecoveredAmount: 72000
      }
    ]);
    console.log('✅ DCAs created');

    // Create DCA Users
    const dcaUsers = await User.create([
      {
        email: 'john@stellar.com',
        password: 'dca123',
        name: 'John Smith',
        role: 'dca',
        dcaId: dcas[0]._id
      },
      {
        email: 'sarah@premier.com',
        password: 'dca123',
        name: 'Sarah Johnson',
        role: 'dca',
        dcaId: dcas[1]._id
      },
      {
        email: 'mike@elite.com',
        password: 'dca123',
        name: 'Mike Davis',
        role: 'dca',
        dcaId: dcas[2]._id
      },
      {
        email: 'lisa@rapid.com',
        password: 'dca123',
        name: 'Lisa Anderson',
        role: 'dca',
        dcaId: dcas[3]._id
      }
    ]);
    console.log('✅ DCA users created');

    // Sample customer names
    const customerNames = [
      'Acme Corporation', 'Global Tech Solutions', 'Metro Logistics', 'Swift Transport',
      'Apex Manufacturing', 'Horizon Retail', 'Pacific Enterprises', 'Summit Industries',
      'Nexus Trading', 'Vertex Systems', 'Omega Services', 'Delta Distribution',
      'Pinnacle Corp', 'Fusion Logistics', 'Cascade Supply', 'Titan Shipping',
      'Phoenix Traders', 'Atlas Commerce', 'Zenith Partners', 'Everest Group',
      'Magna Industries', 'Sterling Freight', 'Quantum Solutions', 'Prism Logistics',
      'Infinity Transport', 'Beacon Services', 'Meridian Trading', 'Skyline Corp'
    ];

    // Create Cases
    const cases = [];
    for (let i = 0; i < 50; i++) {
      const agingDays = Math.floor(Math.random() * 365) + 1;
      const amountDue = Math.floor(Math.random() * 50000) + 1000;
      const riskScore = Math.floor(Math.random() * 100) + 1;
      const customerName = customerNames[Math.floor(Math.random() * customerNames.length)];
      
      const status = Math.random() > 0.7 ? 'Open' : 
                     Math.random() > 0.5 ? 'In-Progress' : 
                     Math.random() > 0.7 ? 'Recovered' : 'Closed';
      
      const assignedDCA = status !== 'Open' ? dcas[Math.floor(Math.random() * dcas.length)]._id : null;
      const assignedAt = assignedDCA ? new Date(Date.now() - agingDays * 24 * 60 * 60 * 1000) : null;

      cases.push({
        caseNumber: `FDX-${Date.now()}-${String(i + 1).padStart(5, '0')}`,
        customerName: `${customerName} #${i + 1}`,
        customerEmail: `contact${i + 1}@${customerName.toLowerCase().replace(/\s/g, '')}.com`,
        customerPhone: `+1-555-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        amountDue,
        agingDays,
        riskScore,
        status,
        assignedDCA,
        assignedAt,
        slaDays: 30,
        slaBreached: assignedAt ? (Date.now() - assignedAt) / (1000 * 60 * 60 * 24) > 30 : false,
        recoveredAmount: status === 'Recovered' ? Math.floor(amountDue * (Math.random() * 0.5 + 0.5)) : 0,
        closedAt: status === 'Closed' || status === 'Recovered' ? new Date() : null,
        remarks: status === 'Open' ? 'Newly created case' : 'Follow-up in progress',
        createdBy: admin._id
      });
    }

    await Case.insertMany(cases);
    console.log('✅ Cases created');

    console.log('\n🎉 Seed data created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:');
    console.log('  Email: admin@fedex.com');
    console.log('  Password: admin123');
    console.log('\nDCA Users:');
    console.log('  Email: john@stellar.com | Password: dca123');
    console.log('  Email: sarah@premier.com | Password: dca123');
    console.log('  Email: mike@elite.com | Password: dca123');
    console.log('  Email: lisa@rapid.com | Password: dca123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

connectDB().then(seedData);
