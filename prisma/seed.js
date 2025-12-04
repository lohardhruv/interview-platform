import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load environment variables
dotenv.config({ path: resolve(__dirname, '../.env') })

// Fix prepared statement issue by modifying DATABASE_URL
let databaseUrl = process.env.DATABASE_URL || ''
// Add ?pgbouncer=true if not present to handle connection pooling
if (databaseUrl && !databaseUrl.includes('pgbouncer=true') && !databaseUrl.includes('?')) {
  databaseUrl += '?pgbouncer=true'
} else if (databaseUrl && !databaseUrl.includes('pgbouncer=true') && databaseUrl.includes('?')) {
  databaseUrl += '&pgbouncer=true'
}

// Create Prisma client with modified URL
const prisma = new PrismaClient({
  log: ['error', 'warn'],
  datasources: {
    db: {
      url: databaseUrl
    }
  }
})

async function main() {
  console.log('🌱 Starting seed...')

  // Test connection first
  try {
    await prisma.$connect()
    console.log('✅ Connected to database')
  } catch (error) {
    console.error('❌ Failed to connect to database:', error)
    throw error
  }

  // First, create auth.users entries if they don't exist (for local DB)
  // For Supabase, these would be created via auth, but for local we need to create them
  try {
    await prisma.$executeRaw`
      INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role)
      VALUES 
        ('00000000-0000-0000-0000-000000000001', 'john.doe@example.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '{}', '{}', false, 'authenticated'),
        ('00000000-0000-0000-0000-000000000002', 'jane.smith@example.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '{}', '{}', false, 'authenticated')
      ON CONFLICT (id) DO NOTHING
    `
    console.log('✅ Created auth users (if needed)')
  } catch (error) {
    // If auth.users doesn't exist (local DB), try without it
    console.log('⚠️  Could not create auth.users (might not exist in local DB)')
    // For local DB without auth schema, we'll use raw SQL to insert user_profiles
    try {
      await prisma.$executeRaw`
        INSERT INTO user_profiles (id, full_name, email, created_at, updated_at)
        VALUES 
          ('00000000-0000-0000-0000-000000000001', 'John Doe', 'john.doe@example.com', NOW(), NOW()),
          ('00000000-0000-0000-0000-000000000002', 'Jane Smith', 'jane.smith@example.com', NOW(), NOW())
        ON CONFLICT (id) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          email = EXCLUDED.email,
          updated_at = NOW()
      `
      console.log('✅ Created user profiles via raw SQL')
    } catch (rawError) {
      console.error('❌ Error creating users:', rawError)
      throw rawError
    }
  }

  // Now get or create user profiles
  const demoUser1 = await prisma.userProfile.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      fullName: 'John Doe',
      email: 'john.doe@example.com',
    },
  })

  const demoUser2 = await prisma.userProfile.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      fullName: 'Jane Smith',
      email: 'jane.smith@example.com',
    },
  })

  console.log('✅ Created demo users')

  // Create interviews with varying scores for analytics
  const interviewData = [
    {
      userId: demoUser1.id,
      jobTitle: 'Senior Software Engineer',
      companyName: 'Tech Corp',
      overallScore: 85,
      completed: true,
      feedbackScores: {
        technical: { algorithms: 90, systemDesign: 85, coding: 88 },
        soft: { communication: 82, problemSolving: 87, teamwork: 80 }
      },
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      completedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    },
    {
      userId: demoUser1.id,
      jobTitle: 'Full Stack Developer',
      companyName: 'StartupXYZ',
      overallScore: 78,
      completed: true,
      feedbackScores: {
        technical: { algorithms: 75, systemDesign: 80, coding: 79 },
        soft: { communication: 80, problemSolving: 75, teamwork: 82 }
      },
      createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), // 25 days ago
      completedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
    },
    {
      userId: demoUser1.id,
      jobTitle: 'React Developer',
      companyName: 'WebDev Inc',
      overallScore: 82,
      completed: true,
      feedbackScores: {
        technical: { algorithms: 80, systemDesign: 85, coding: 81 },
        soft: { communication: 85, problemSolving: 80, teamwork: 83 }
      },
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
      completedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    },
    {
      userId: demoUser1.id,
      jobTitle: 'Backend Engineer',
      companyName: 'Cloud Services',
      overallScore: 88,
      completed: true,
      feedbackScores: {
        technical: { algorithms: 90, systemDesign: 92, coding: 85 },
        soft: { communication: 85, problemSolving: 90, teamwork: 87 }
      },
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      completedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    },
    {
      userId: demoUser1.id,
      jobTitle: 'DevOps Engineer',
      companyName: 'Infrastructure Co',
      overallScore: 75,
      completed: true,
      feedbackScores: {
        technical: { algorithms: 70, systemDesign: 78, coding: 77 },
        soft: { communication: 75, problemSolving: 73, teamwork: 80 }
      },
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      completedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
    {
      userId: demoUser1.id,
      jobTitle: 'Senior Software Engineer',
      companyName: 'BigTech',
      overallScore: 92,
      completed: true,
      feedbackScores: {
        technical: { algorithms: 95, systemDesign: 90, coding: 91 },
        soft: { communication: 90, problemSolving: 93, teamwork: 92 }
      },
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      userId: demoUser1.id,
      jobTitle: 'Frontend Developer',
      companyName: 'Design Studio',
      overallScore: 80,
      completed: true,
      feedbackScores: {
        technical: { algorithms: 75, systemDesign: 82, coding: 83 },
        soft: { communication: 85, problemSolving: 78, teamwork: 82 }
      },
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    // Add some incomplete interviews
    {
      userId: demoUser1.id,
      jobTitle: 'Mobile Developer',
      companyName: 'App Startup',
      overallScore: null,
      completed: false,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    },
  ]

  for (const interview of interviewData) {
    await prisma.interview.create({
      data: interview,
    })
  }

  console.log('✅ Created demo interviews')

  // Create peer rooms
  const peerRoom1 = await prisma.peerRoom.create({
    data: {
      creatorId: demoUser1.id,
      title: 'React Practice Session',
      description: 'Practicing React interview questions',
      isPublic: true,
      maxParticipants: 2,
      currentParticipants: 2,
      status: 'completed',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  })

  const peerRoom2 = await prisma.peerRoom.create({
    data: {
      creatorId: demoUser1.id,
      title: 'System Design Practice',
      description: 'Discussing system design patterns',
      isPublic: true,
      maxParticipants: 2,
      currentParticipants: 2,
      status: 'completed',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  })

  console.log('✅ Created demo peer rooms')

  // Add participants
  await prisma.peerRoomParticipant.createMany({
    data: [
      {
        roomId: peerRoom1.id,
        userId: demoUser1.id,
        role: 'interviewee',
        joinedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        roomId: peerRoom1.id,
        userId: demoUser2.id,
        role: 'interviewer',
        joinedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        roomId: peerRoom2.id,
        userId: demoUser1.id,
        role: 'interviewee',
        joinedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        roomId: peerRoom2.id,
        userId: demoUser2.id,
        role: 'interviewer',
        joinedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    ],
    skipDuplicates: true,
  })

  console.log('✅ Created demo participants')

  // Create peer meeting scores
  await prisma.peerMeetingScore.createMany({
    data: [
      {
        roomId: peerRoom1.id,
        ratedUserId: demoUser1.id,
        raterUserId: demoUser2.id,
        overallScore: 85,
        communicationScore: 88,
        technicalScore: 82,
        problemSolvingScore: 85,
        feedbackText: 'Great communication skills and solid technical knowledge. Could improve on explaining thought process more clearly.',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        roomId: peerRoom2.id,
        ratedUserId: demoUser1.id,
        raterUserId: demoUser2.id,
        overallScore: 90,
        communicationScore: 92,
        technicalScore: 88,
        problemSolvingScore: 90,
        feedbackText: 'Excellent problem-solving approach. Very clear explanations and well-structured solutions.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    ],
    skipDuplicates: true,
  })

  console.log('✅ Created demo peer meeting scores')

  console.log('🎉 Seed completed successfully!')
  console.log('\n📊 Demo Data Summary:')
  console.log(`   - Users: 2`)
  console.log(`   - Interviews: ${interviewData.length} (${interviewData.filter(i => i.completed).length} completed)`)
  console.log(`   - Peer Rooms: 2`)
  console.log(`   - Peer Scores: 2`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
    console.log('✅ Disconnected from database')
  })
  .catch(async (e) => {
    console.error('❌ Error seeding database:', e)
    try {
      await prisma.$disconnect()
    } catch (disconnectError) {
      // Ignore disconnect errors
    }
    process.exit(1)
  })


