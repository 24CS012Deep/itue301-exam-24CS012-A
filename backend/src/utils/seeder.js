import Member from '../models/Member.js';
import Trainer from '../models/Trainer.js';
import ClassBooking from '../models/ClassBooking.js';

export const seedDatabase = async () => {
  try {
    const trainerCount = await Trainer.countDocuments();
    if (trainerCount > 0) {
      console.log('[Seeder] Database already populated. Skipping initial seed.');
      return;
    }

    console.log('[Seeder] Seeding initial FitZone data...');

    // 1. Seed Members
    const members = await Member.create([
      {
        name: 'Alex Rivera',
        email: 'alex@fitzone.com',
        phone: '+1 (555) 234-5678',
        membershipType: 'premium',
        password: 'password123',
        role: 'member',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      },
      {
        name: 'Sarah Connor',
        email: 'sarah@fitzone.com',
        phone: '+1 (555) 876-5432',
        membershipType: 'platinum',
        password: 'password123',
        role: 'member',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
      },
      {
        name: 'Jordan Hayes',
        email: 'jordan@fitzone.com',
        phone: '+1 (555) 345-6789',
        membershipType: 'basic',
        password: 'password123',
        role: 'member',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
      },
      {
        name: 'FitZone Administrator',
        email: 'admin@fitzone.com',
        phone: '+1 (555) 999-0000',
        membershipType: 'platinum',
        password: 'password123',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
      },
      {
        name: 'Marcus Vance',
        email: 'trainer@fitzone.com',
        phone: '+1 (555) 456-7890',
        membershipType: 'platinum',
        password: 'password123',
        role: 'trainer',
        avatar: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=150&auto=format&fit=crop&q=80'
      }
    ]);

    // 2. Seed Trainers (with varied availability as specified in Task 1 & 4)
    const trainers = await Trainer.create([
      {
        name: 'Marcus Vance',
        specialization: 'HIIT & Functional Conditioning',
        available: true,
        bio: 'Former collegiate decathlete specializing in explosive power, metabolic conditioning, and fat loss circuits.',
        avatar: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400&auto=format&fit=crop&q=80',
        rating: 4.95,
        experienceYears: 8,
        certifications: ['CSCS', 'NASM-PES', 'CPR/AED']
      },
      {
        name: 'Elena Rostova',
        specialization: 'Power Yoga & Vinyasa Flow',
        available: true,
        bio: 'Yoga Alliance 500-RYT master instructor focusing on mobility, breathwork, postural alignment, and core stability.',
        avatar: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&auto=format&fit=crop&q=80',
        rating: 4.98,
        experienceYears: 6,
        certifications: ['ERYT-500', 'FMS Level 2']
      },
      {
        name: 'Damon Thorne',
        specialization: 'CrossFit & Olympic Weightlifting',
        available: false, // Fully Booked demonstration
        bio: 'USA Weightlifting Level 2 coach guiding athletes through clean & jerk, snatch technique, and maximum power generation.',
        avatar: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&auto=format&fit=crop&q=80',
        rating: 4.90,
        experienceYears: 10,
        certifications: ['USAW-L2', 'CrossFit L3']
      },
      {
        name: 'Maya Lin',
        specialization: 'Reformer Pilates & Core Rehab',
        available: true,
        bio: 'Balanced Body certified Pilates instructor dedicated to spine decompression, deep core activation, and athletic agility.',
        avatar: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?w=400&auto=format&fit=crop&q=80',
        rating: 4.92,
        experienceYears: 5,
        certifications: ['PMA-CPT', 'TRX Master']
      },
      {
        name: 'Liam Gallagher',
        specialization: 'Boxing & Kickboxing Fight Prep',
        available: true,
        bio: 'Professional boxing coach delivering high-tempo mitt work, footwork drills, and defensive endurance sessions.',
        avatar: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80',
        rating: 4.88,
        experienceYears: 7,
        certifications: ['USA Boxing Coach', 'ISSA-CPT']
      },
      {
        name: 'Chloe Bennett',
        specialization: 'Hypertrophy & Strength Training',
        available: false, // Fully Booked demonstration
        bio: 'Bodybuilding specialist and sports nutritionist helping athletes build lean muscle mass with progressive overload.',
        avatar: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=400&auto=format&fit=crop&q=80',
        rating: 4.97,
        experienceYears: 9,
        certifications: ['ACSM-EP', 'Precision Nutrition L1']
      }
    ]);

    // 3. Seed ClassBookings
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    await ClassBooking.create([
      {
        memberId: members[0]._id, // Alex Rivera
        trainerId: trainers[0]._id, // Marcus Vance
        className: 'Metabolic Inferno HIIT',
        date: tomorrow,
        timeSlot: '07:00 AM - 08:00 AM',
        status: 'booked',
        notes: 'Pre-workout stretch preferred'
      },
      {
        memberId: members[0]._id, // Alex Rivera
        trainerId: trainers[1]._id, // Elena Rostova
        className: 'Sunrise Vinyasa Flow',
        date: nextWeek,
        timeSlot: '06:30 AM - 07:30 AM',
        status: 'booked',
        notes: 'Focus on hamstring flexibility'
      },
      {
        memberId: members[0]._id, // Alex Rivera
        trainerId: trainers[4]._id, // Liam Gallagher
        className: 'Fight Club Boxing Drills',
        date: yesterday,
        timeSlot: '06:00 PM - 07:00 PM',
        status: 'attended',
        notes: 'Great workout, improved jab speed'
      },
      {
        memberId: members[1]._id, // Sarah Connor
        trainerId: trainers[3]._id, // Maya Lin
        className: 'Reformer Sculpt & Tone',
        date: tomorrow,
        timeSlot: '09:00 AM - 10:00 AM',
        status: 'booked',
        notes: ''
      },
      {
        memberId: members[2]._id, // Jordan Hayes
        trainerId: trainers[0]._id, // Marcus Vance
        className: 'Spartan Strength Circuit',
        date: yesterday,
        timeSlot: '05:30 PM - 06:30 PM',
        status: 'cancelled',
        notes: 'Rescheduled due to travel'
      }
    ]);

    console.log('[Seeder] FitZone data seeded successfully!');
  } catch (error) {
    console.error(`[Seeder] Error during seedDatabase: ${error.message}`);
  }
};
