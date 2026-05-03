import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';

const sampleLessons = [
  {
    classLevel: '10',
    title: 'Introduction to Trigonometry',
    description: 'Learn the basics of sines, cosines, and tangents with real-world examples.',
    youtubeId: 'qj7d_f_fK_U',
    order: 1
  },
  {
    classLevel: '10',
    title: 'Cell Biology: The Unit of Life',
    description: 'Exploring the microscopic world within us. Understanding cell organelles.',
    youtubeId: 'O5e7L_nI-BY',
    order: 2
  },
  {
    classLevel: '9',
    title: 'Laws of Motion - Newton',
    description: 'Every action has an equal and opposite reaction. Learn how the world moves.',
    youtubeId: 'kKKM8Y-u7ds',
    order: 1
  }
];

const sampleTests = [
  {
    classLevel: '10',
    title: 'Mathematics Weekly Quiz - Week 1',
    weekNumber: 1,
    questions: [
      {
        id: 'q1',
        question: 'What is the sum of angles in a triangle?',
        options: ['90°', '180°', '360°', '270°'],
        answer: '180°'
      },
      {
        id: 'q2',
        question: 'If sin(A) = 1/2, what is A?',
        options: ['30°', '45°', '60°', '90°'],
        answer: '30°'
      },
      {
        id: 'q3',
        question: 'Who is known as the father of Geometry?',
        options: ['Pythagoras', 'Euclid', 'Archimedes', 'Newton'],
        answer: 'Euclid'
      }
    ]
  }
];

export async function seedInitialData() {
  const lessonsSnap = await getDocs(collection(db, 'lessons'));
  if (lessonsSnap.empty) {
    for (const lesson of sampleLessons) {
      await addDoc(collection(db, 'lessons'), lesson);
    }
  }

  const testsSnap = await getDocs(collection(db, 'tests'));
  if (testsSnap.empty) {
    for (const test of sampleTests) {
      await addDoc(collection(db, 'tests'), test);
    }
  }
}
