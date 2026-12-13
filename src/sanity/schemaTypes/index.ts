import { type SchemaTypeDefinition } from 'sanity'

// 1. Fun Fact Schema
const funFact: SchemaTypeDefinition = {
  name: 'funFact',
  title: 'WTF / Fun Fact',
  type: 'document',
  fields: [
    { 
      name: 'category', 
      type: 'string', 
      title: 'Κατηγορία',
      options: {
        list: [
          { title: 'Music', value: 'music' },
          { title: 'Cinema', value: 'cinema' },
          { title: 'History', value: 'history' },
          { title: 'Trivia', value: 'trivia' },
        ],
        layout: 'radio'
      }
    },
    { 
      name: 'factText', 
      type: 'text', 
      title: 'Κείμενο Fun Fact',
      rows: 3
    },
    { 
      name: 'image', 
      type: 'image', 
      title: 'Εικόνα', 
      options: { hotspot: true } 
    },
    {
      name: 'internalName',
      type: 'string',
      title: 'Όνομα (Εσωτερική χρήση)',
    }
  ],
  preview: {
    select: {
      title: 'internalName',
      subtitle: 'category',
      media: 'image'
    }
  }
}

// 2. Quiz Schema
const quiz: SchemaTypeDefinition = {
  name: 'quiz',
  title: 'Quiz',
  type: 'document',
  fields: [
    {
      name: 'title',
      type: 'string',
      title: 'Τίτλος Quiz',
      description: 'π.χ. Πόσο καλά ξέρεις τα 00s;'
    },
    {
      name: 'slug',
      type: 'slug',
      title: 'Slug',
      options: { source: 'title' }
    },
    {
      name: 'featuredImage',
      type: 'image',
      title: 'Featured Image (Κεντρική Εικόνα)',
      description: 'Η εικόνα εξωφύλλου του Quiz',
      options: { hotspot: true }
    },
    {
      name: 'questions',
      type: 'array',
      title: 'Ερωτήσεις',
      of: [
        {
          type: 'object',
          name: 'question',
          title: 'Ερώτηση',
          fields: [
            { name: 'questionText', type: 'string', title: 'Ερώτηση' },
            { 
              name: 'questionImage', 
              type: 'image', 
              title: 'Εικόνα Ερώτησης (Προαιρετική)', 
              options: { hotspot: true } 
            },
            {
              name: 'answers',
              type: 'array',
              title: 'Απαντήσεις',
              of: [
                {
                  type: 'object',
                  name: 'answer',
                  title: 'Απάντηση',
                  fields: [
                    { name: 'text', type: 'string', title: 'Κείμενο Απάντησης' },
                    { name: 'isCorrect', type: 'boolean', title: 'Είναι η σωστή;', initialValue: false }
                  ]
                }
              ],
              validation: (Rule) => Rule.min(2).max(4)
            }
          ],
          preview: {
            select: {
              title: 'questionText',
              media: 'questionImage'
            }
          }
        }
      ]
    },
    {
      name: 'results',
      type: 'array',
      title: 'Μηνύματα Αποτελεσμάτων (Σκορ)',
      description: 'Ορίστε τι θα εμφανίζεται στον χρήστη ανάλογα με τις σωστές απαντήσεις που συγκέντρωσε.',
      of: [
        {
          type: 'object',
          name: 'resultScore',
          title: 'Αποτέλεσμα βάσει Σκορ',
          fields: [
            { 
              name: 'minScore', 
              type: 'number', 
              title: 'Ελάχιστο Σκορ (Σωστές Απαντήσεις)',
              description: 'π.χ. 0'
            },
            { 
              name: 'maxScore', 
              type: 'number', 
              title: 'Μέγιστο Σκορ (Σωστές Απαντήσεις)',
              description: 'π.χ. 3'
            },
            { 
              name: 'title', 
              type: 'string', 
              title: 'Τίτλος Αποτελέσματος', 
              description: 'π.χ. Απογοήτευση! ή Είσαι Θεός!' 
            },
            { 
              name: 'text', 
              type: 'text', 
              title: 'Λόγια / Σχόλιο', 
              rows: 3,
              description: 'Το κείμενο που θα διαβάσει ο χρήστης.'
            }
          ],
          preview: {
            select: {
              title: 'title',
              min: 'minScore',
              max: 'maxScore'
            },
            prepare({ title, min, max }) {
              return {
                title: title,
                subtitle: `Για σωστές απαντήσεις από: ${min} έως ${max}`
              }
            }
          }
        }
      ]
    }
  ],
  preview: {
    select: {
      title: 'title',
      media: 'featuredImage'
    }
  }
}

// 3. Wordle Word Schema
const wordleWord: SchemaTypeDefinition = {
  name: 'wordleWord',
  title: 'Wordle - Λέξεις',
  type: 'document',
  fields: [
    {
      name: 'word',
      type: 'string',
      title: 'Λέξη (5 κεφαλαία ελληνικά γράμματα, χωρίς τόνους)',
      description: 'π.χ. ΣΠΙΤΙ, ΒΟΥΝΟ, ΨΩΜΙ',
      validation: (Rule) =>
        Rule.required()
          .length(5)
          .regex(/^[Α-Ω]{5}$/, { name: 'greek-caps' })
          .error('Ακριβώς 5 κεφαλαία ελληνικά γράμματα, χωρίς τόνους'),
    },
  ],
  preview: {
    select: { title: 'word' }
  }
}

// 4. Memory Game Schema (Singleton)
const memoryGame: SchemaTypeDefinition = {
  name: 'memoryGame',
  title: 'Memory Game - Κάρτες',
  type: 'document',
  fields: [
    {
      name: 'cards',
      type: 'array',
      title: 'Οι 8 εικόνες των καρτών',
      description: 'Πρόσθεσε ακριβώς 8 εικόνες. Κάθε μία θα εμφανίζεται σε ζευγάρι (16 κάρτες συνολικά στο 4x4 grid).',
      of: [{ type: 'image', options: { hotspot: true } }],
      validation: (Rule) => Rule.length(8).error('Χρειάζονται ακριβώς 8 εικόνες.'),
    },
  ],
  preview: {
    prepare() {
      return { title: 'Memory Game Κάρτες' };
    },
  },
}

// Εξαγωγή όλων των schemas μαζί
export const schema: { types: SchemaTypeDefinition[] } = {
  types: [funFact, quiz, wordleWord, memoryGame],
}