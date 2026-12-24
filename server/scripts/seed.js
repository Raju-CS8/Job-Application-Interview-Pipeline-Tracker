const { connectDatabase, disconnectDatabase } = require('../src/config/db');
const User = require('../src/models/user.model');
const { Application } = require('../src/models/application.model');

function daysFromNow(offsetDays, hour = 11) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function seedDatabase() {
  try {
    await connectDatabase();

    const demoEmail = 'demo@trackhire.dev';
    let user = await User.findOne({ email: demoEmail });

    if (!user) {
      user = await User.create({
        name: 'Raju Kumar',
        email: demoEmail,
        password: 'Password123',
        targetRole: 'Full-Stack MERN Engineer',
        weeklyGoal: 8,
      });
      console.log(`[Seed] Created demo user: ${demoEmail} / Password123`);
    } else {
      console.log(`[Seed] Found existing demo user: ${demoEmail}`);
    }

    await Application.deleteMany({ user: user._id });

    const sampleApps = [
      {
        company: 'Atlassian',
        role: 'Full-Stack Software Engineer',
        location: 'Bengaluru, India',
        workMode: 'remote',
        status: 'interview',
        priority: 'high',
        source: 'Referral',
        resumeVersion: 'v2.4-fullstack',
        jobUrl: 'https://www.atlassian.com/company/careers',
        salaryMin: 2400000,
        salaryMax: 3200000,
        currency: 'INR',
        appliedDate: daysFromNow(-12),
        followUpDate: daysFromNow(1),
        contactName: 'Ananya Sharma',
        contactEmail: 'ananya.recruiter@atlassian.example',
        notes: 'Strong match on React + Node microservices. Prepare system design for collaborative board.',
        tags: ['MERN', 'Distributed Systems', 'Referral'],
        interviews: [
          {
            roundName: 'Recruiter Phone Screen',
            scheduledAt: daysFromNow(-8, 15),
            durationMinutes: 30,
            interviewer: 'Ananya Sharma',
            outcome: 'passed',
            notes: 'Discussed compensation band and remote culture.',
          },
          {
            roundName: 'Frontend & API Architecture Round',
            scheduledAt: daysFromNow(2, 11),
            durationMinutes: 60,
            interviewer: 'Karthik Rao',
            meetingLink: 'https://meet.google.com/trackhire-atlassian-demo',
            outcome: 'scheduled',
            notes: 'Focus on React state architecture and REST API error handling.',
          },
        ],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-12), note: 'Applied via employee referral' },
          { fromStatus: 'applied', toStatus: 'screening', changedAt: daysFromNow(-9), note: 'Recruiter reached out' },
          { fromStatus: 'screening', toStatus: 'interview', changedAt: daysFromNow(-6), note: 'Advanced to technical loop' },
        ],
      },
      {
        company: 'Postman',
        role: 'Software Engineer II (Node.js)',
        location: 'Bengaluru, India',
        workMode: 'hybrid',
        status: 'offer',
        priority: 'high',
        source: 'Company Site',
        resumeVersion: 'v2.4-fullstack',
        jobUrl: 'https://www.postman.com/company/careers/',
        salaryMin: 2200000,
        salaryMax: 2800000,
        currency: 'INR',
        appliedDate: daysFromNow(-25),
        followUpDate: daysFromNow(3),
        contactName: 'Vikram Nair',
        contactEmail: 'vikram@postman.example',
        notes: 'Received verbal offer; reviewing equity breakdown and joining bonus.',
        tags: ['Node.js', 'API Platform', 'Offer'],
        interviews: [
          {
            roundName: 'Technical Coding Round',
            scheduledAt: daysFromNow(-18, 14),
            durationMinutes: 60,
            interviewer: 'Meera Iyer',
            outcome: 'passed',
            notes: 'Built rate limiter and async request batcher.',
          },
          {
            roundName: 'Hiring Manager Bar Raiser',
            scheduledAt: daysFromNow(-10, 16),
            durationMinutes: 45,
            interviewer: 'Vikram Nair',
            outcome: 'passed',
            notes: 'Deep dive into production debugging and database indexing.',
          },
        ],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-25), note: 'Direct portal application' },
          { fromStatus: 'applied', toStatus: 'screening', changedAt: daysFromNow(-21), note: 'Online assessment cleared' },
          { fromStatus: 'screening', toStatus: 'interview', changedAt: daysFromNow(-18), note: 'Technical rounds started' },
          { fromStatus: 'interview', toStatus: 'offer', changedAt: daysFromNow(-3), note: 'Verbal offer received' },
        ],
      },
      {
        company: 'Razorpay',
        role: 'SDE-2 Frontend (React)',
        location: 'Bengaluru, India',
        workMode: 'hybrid',
        status: 'interview',
        priority: 'high',
        source: 'LinkedIn',
        resumeVersion: 'v2.4-fullstack',
        salaryMin: 2000000,
        salaryMax: 2700000,
        currency: 'INR',
        appliedDate: daysFromNow(-9),
        followUpDate: daysFromNow(0),
        contactName: 'Rohan Deshmukh',
        notes: 'Machine coding round coming up — review debouncing, accessibility, and React performance.',
        tags: ['React', 'Fintech', 'Performance'],
        interviews: [
          {
            roundName: 'Machine Coding Round',
            scheduledAt: daysFromNow(1, 14),
            durationMinutes: 90,
            interviewer: 'Priya Menon',
            meetingLink: 'https://zoom.us/j/trackhire-razorpay-demo',
            outcome: 'scheduled',
            notes: 'Live React UI build + state management review.',
          },
        ],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-9), note: 'Applied via LinkedIn Easy Apply' },
          { fromStatus: 'applied', toStatus: 'interview', changedAt: daysFromNow(-4), note: 'Shortlisted directly for machine coding' },
        ],
      },
      {
        company: 'BrowserStack',
        role: 'Full-Stack Developer',
        location: 'Mumbai, India',
        workMode: 'remote',
        status: 'screening',
        priority: 'medium',
        source: 'LinkedIn',
        resumeVersion: 'v2.3-node',
        salaryMin: 1800000,
        salaryMax: 2400000,
        currency: 'INR',
        appliedDate: daysFromNow(-6),
        followUpDate: daysFromNow(-1),
        contactName: 'Sneha Kulkarni',
        notes: 'Completed take-home assignment; send polite follow-up today.',
        tags: ['DevTools', 'Remote', 'Take-home'],
        interviews: [],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-6), note: 'Applied on LinkedIn' },
          { fromStatus: 'applied', toStatus: 'screening', changedAt: daysFromNow(-3), note: 'Take-home assignment submitted' },
        ],
      },
      {
        company: 'Zerodha',
        role: 'Web Platform Engineer',
        location: 'Bengaluru, India',
        workMode: 'onsite',
        status: 'screening',
        priority: 'high',
        source: 'Company Site',
        resumeVersion: 'v2.4-fullstack',
        salaryMin: 1900000,
        salaryMax: 2600000,
        currency: 'INR',
        appliedDate: daysFromNow(-5),
        followUpDate: daysFromNow(4),
        notes: 'Recruiter asked for GitHub portfolio and open-source project links.',
        tags: ['Fintech', 'Clean Code'],
        interviews: [],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-5), note: 'Applied via careers page' },
          { fromStatus: 'applied', toStatus: 'screening', changedAt: daysFromNow(-2), note: 'Portfolio review in progress' },
        ],
      },
      {
        company: 'Freshworks',
        role: 'Senior Software Engineer - MERN',
        location: 'Chennai, India',
        workMode: 'hybrid',
        status: 'applied',
        priority: 'medium',
        source: 'Naukri',
        resumeVersion: 'v2.4-fullstack',
        salaryMin: 1700000,
        salaryMax: 2300000,
        currency: 'INR',
        appliedDate: daysFromNow(-3),
        followUpDate: daysFromNow(5),
        notes: 'Matches CRM dashboard experience closely.',
        tags: ['SaaS', 'Chennai'],
        interviews: [],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-3), note: 'Application submitted' },
        ],
      },
      {
        company: 'Zoho',
        role: 'Member Technical Staff (Web)',
        location: 'Chennai, India',
        workMode: 'onsite',
        status: 'applied',
        priority: 'medium',
        source: 'Referral',
        resumeVersion: 'v2.3-node',
        salaryMin: 1400000,
        salaryMax: 2000000,
        currency: 'INR',
        appliedDate: daysFromNow(-2),
        followUpDate: daysFromNow(6),
        notes: 'Referred by college senior in Zoho Analytics team.',
        tags: ['Product', 'Referral'],
        interviews: [],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-2), note: 'Referral submitted' },
        ],
      },
      {
        company: 'Swiggy',
        role: 'Backend Engineer (Node.js & MongoDB)',
        location: 'Bengaluru, India',
        workMode: 'hybrid',
        status: 'rejected',
        priority: 'medium',
        source: 'LinkedIn',
        resumeVersion: 'v2.2-general',
        salaryMin: 1800000,
        salaryMax: 2500000,
        currency: 'INR',
        appliedDate: daysFromNow(-20),
        notes: 'Feedback: stronger focus needed on high-throughput caching patterns.',
        tags: ['Consumer Tech', 'Node.js'],
        interviews: [
          {
            roundName: 'DSA & Backend Round',
            scheduledAt: daysFromNow(-14, 11),
            durationMinutes: 60,
            interviewer: 'Arjun Verma',
            outcome: 'failed',
            notes: 'Need to practice Redis eviction & MongoDB aggregation tuning.',
          },
        ],
        statusHistory: [
          { fromStatus: null, toStatus: 'applied', changedAt: daysFromNow(-20), note: 'Applied on LinkedIn' },
          { fromStatus: 'applied', toStatus: 'interview', changedAt: daysFromNow(-16), note: 'Invited for technical round' },
          { fromStatus: 'interview', toStatus: 'rejected', changedAt: daysFromNow(-12), note: 'Not moving forward after R1' },
        ],
      },
      {
        company: 'CRED',
        role: 'Product Engineer (Full-Stack)',
        location: 'Bengaluru, India',
        workMode: 'onsite',
        status: 'wishlist',
        priority: 'high',
        source: 'Wellfound',
        resumeVersion: 'v2.4-fullstack',
        salaryMin: 2300000,
        salaryMax: 3000000,
        currency: 'INR',
        appliedDate: daysFromNow(-1),
        followUpDate: daysFromNow(2),
        notes: 'Polish portfolio case study before applying.',
        tags: ['Fintech', 'UI Craft'],
        interviews: [],
        statusHistory: [
          { fromStatus: null, toStatus: 'wishlist', changedAt: daysFromNow(-1), note: 'Saved to wishlist' },
        ],
      },
      {
        company: 'Linear',
        role: 'Full-Stack Product Engineer',
        location: 'Remote (Global)',
        workMode: 'remote',
        status: 'wishlist',
        priority: 'low',
        source: 'Company Site',
        resumeVersion: 'v2.4-fullstack',
        salaryMin: 3500000,
        salaryMax: 4500000,
        currency: 'INR',
        appliedDate: daysFromNow(-4),
        notes: 'Dream product-engineering team; prepare custom cover note.',
        tags: ['Remote', 'Product'],
        interviews: [],
        statusHistory: [
          { fromStatus: null, toStatus: 'wishlist', changedAt: daysFromNow(-4), note: 'Bookmarked role' },
        ],
      },
    ];

    const docs = sampleApps.map((item) => ({ ...item, user: user._id }));
    await Application.insertMany(docs);
    console.log(`[Seed] Inserted ${docs.length} realistic job applications for ${demoEmail}`);
  } catch (err) {
    console.error('[Seed] Error seeding database:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

seedDatabase();
