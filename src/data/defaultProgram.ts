import { TrainingProgram, MuscleGroup, WorkoutSession, PersonalRecord } from '../types/workout';

// 4-Week Program loaded directly from the user's PDF document
export const PDF_PROGRAM: TrainingProgram = {
  id: 'pdf-4-week-routine',
  title: '4-Недельный Цикл Силы и Массы (из PDF)',
  description: 'Программа прогрессивных силовых нагрузок с циклированием интенсивности (60%, 70%, 80%) на 3 тренировочных дня в неделю.',
  weeksCount: 4,
  daysPerWeek: 3,
  days: [
    // 1 НЕДЕЛЯ
    {
      id: 'w1-d1',
      week: 1,
      day: 1,
      dayTitle: '1 Неделя — День 1 (Ноги / Грудь / Руки)',
      exercises: [
        { id: 'e1', name: 'Приседания гаак', muscleGroup: 'Ноги', defaultSets: 3, defaultReps: 12, targetPercent: '60%' },
        { id: 'e2', name: 'Жим штанги лежа', muscleGroup: 'Грудь', defaultSets: 5, defaultReps: 6, targetPercent: '80%' },
        { id: 'e3', name: 'Разведения гантелей лежа (бабочка)', muscleGroup: 'Грудь', defaultSets: 3, defaultReps: 12 },
        { id: 'e4', name: 'Подъем штанги на бицепс', muscleGroup: 'Бицепс', defaultSets: 4, defaultReps: 8 },
        { id: 'e5', name: 'Скручивания на пресс', muscleGroup: 'Пресс', defaultSets: 2, defaultReps: 50 },
      ]
    },
    {
      id: 'w1-d2',
      week: 1,
      day: 2,
      dayTitle: '1 Неделя — День 2 (Тяга / Плечи / Брусья)',
      exercises: [
        { id: 'e6', name: 'Румынская тяга', muscleGroup: 'Спина', defaultSets: 5, defaultReps: 10, targetPercent: '80%' },
        { id: 'e7', name: 'Жим в хаммере вверх', muscleGroup: 'Плечи', defaultSets: 3, defaultReps: 12, targetPercent: '60%' },
        { id: 'e8', name: 'Отжимания от брусьев (с отягощением)', muscleGroup: 'Трицепс', defaultSets: 4, defaultReps: 8 },
        { id: 'e9', name: 'Подъем гантелей на бицепс стоя', muscleGroup: 'Бицепс', defaultSets: 3, defaultReps: 12 },
        { id: 'e10', name: 'Подъем ног согнутых в коленях на пресс', muscleGroup: 'Пресс', defaultSets: 4, defaultReps: 15 },
      ]
    },
    {
      id: 'w1-d3',
      week: 1,
      day: 3,
      dayTitle: '1 Неделя — День 3 (Платформа / Силовой жим / Спина)',
      exercises: [
        { id: 'e11', name: 'Жим платформы', muscleGroup: 'Ноги', defaultSets: 4, defaultReps: 8, targetPercent: '70%' },
        { id: 'e12', name: 'Жим штанги лежа', muscleGroup: 'Грудь', defaultSets: 4, defaultReps: 4, targetPercent: '80%' },
        { id: 'e13', name: 'Тяга вертикального блока', muscleGroup: 'Спина', defaultSets: 4, defaultReps: 8 },
        { id: 'e14', name: 'Жим Арнольда', muscleGroup: 'Плечи', defaultSets: 4, defaultReps: 8 },
        { id: 'e15', name: 'Скручивания на пресс', muscleGroup: 'Пресс', defaultSets: 2, defaultReps: 50 },
      ]
    },

    // 2 НЕДЕЛЯ
    {
      id: 'w2-d1',
      week: 2,
      day: 1,
      dayTitle: '2 Неделя — День 1 (Спина / Ноги / Шраги)',
      exercises: [
        { id: 'e16', name: 'Гиперэкстензия', muscleGroup: 'Спина', defaultSets: 3, defaultReps: 12 },
        { id: 'e17', name: 'Жим ногами на бицепс', muscleGroup: 'Ноги', defaultSets: 3, defaultReps: 12, targetPercent: '60%' },
        { id: 'e18', name: 'Жим в хаммере вниз', muscleGroup: 'Грудь', defaultSets: 4, defaultReps: 8, targetPercent: '70%' },
        { id: 'e19', name: 'Шраги со штангой', muscleGroup: 'Трапеции', defaultSets: 4, defaultReps: 15 },
        { id: 'e20', name: 'Тяга вертикального блока на бицепс', muscleGroup: 'Бицепс', defaultSets: 5, defaultReps: 10 },
      ]
    },
    {
      id: 'w2-d2',
      week: 2,
      day: 2,
      dayTitle: '2 Неделя — День 2 (Кубковые приседания / Жим лежа / Плечи)',
      exercises: [
        { id: 'e21', name: 'Приседания кубковые', muscleGroup: 'Ноги', defaultSets: 4, defaultReps: 20 },
        { id: 'e22', name: 'Жим штанги лежа', muscleGroup: 'Грудь', defaultSets: 5, defaultReps: 6, targetPercent: '80%' },
        { id: 'e23', name: 'Жим штанги стоя', muscleGroup: 'Плечи', defaultSets: 4, defaultReps: 8 },
        { id: 'e24', name: 'Жим к низу в блочном тренажере', muscleGroup: 'Трицепс', defaultSets: 3, defaultReps: 12 },
        { id: 'e25', name: 'Подъем прямых ног на пресс', muscleGroup: 'Пресс', defaultSets: 4, defaultReps: 12 },
      ]
    },
    {
      id: 'w2-d3',
      week: 2,
      day: 3,
      dayTitle: '2 Неделя — День 3 (Становая тяга / Хаммер / Спина)',
      exercises: [
        { id: 'e26', name: 'Становая тяга', muscleGroup: 'Спина', defaultSets: 5, defaultReps: 6, targetPercent: '80%' },
        { id: 'e27', name: 'Жим в хаммере вверх', muscleGroup: 'Плечи', defaultSets: 3, defaultReps: 12, targetPercent: '60%' },
        { id: 'e28', name: 'Тяга вертикального блока (на широчайшие)', muscleGroup: 'Спина', defaultSets: 3, defaultReps: 12 },
        { id: 'e29', name: 'Подъем штанги на бицепс стоя', muscleGroup: 'Бицепс', defaultSets: 3, defaultReps: 12 },
        { id: 'e30', name: 'Скручивания на пресс', muscleGroup: 'Пресс', defaultSets: 2, defaultReps: 50 },
      ]
    },

    // 3 НЕДЕЛЯ
    {
      id: 'w3-d1',
      week: 3,
      day: 1,
      dayTitle: '3 Неделя — День 1 (Гаак 70% / Узкий жим / Разведения)',
      exercises: [
        { id: 'e31', name: 'Приседания гаак', muscleGroup: 'Ноги', defaultSets: 4, defaultReps: 8, targetPercent: '70%' },
        { id: 'e32', name: 'Жим штанги лежа узким хватом', muscleGroup: 'Трицепс', defaultSets: 4, defaultReps: 8, targetPercent: '70%' },
        { id: 'e33', name: 'Жим гантелей стоя', muscleGroup: 'Плечи', defaultSets: 3, defaultReps: 12 },
        { id: 'e34', name: 'Разведение рук с гантелями стоя', muscleGroup: 'Плечи', defaultSets: 4, defaultReps: 8 },
        { id: 'e35', name: 'Подъемы согнутых ног в висе (коленей)', muscleGroup: 'Пресс', defaultSets: 4, defaultReps: 15 },
      ]
    },
    {
      id: 'w3-d2',
      week: 3,
      day: 2,
      dayTitle: '3 Неделя — День 2 (Румынская тяга / Французский жим / Скотт)',
      exercises: [
        { id: 'e36', name: 'Румынская тяга', muscleGroup: 'Спина', defaultSets: 5, defaultReps: 10, targetPercent: '80%' },
        { id: 'e37', name: 'Жим в хаммере вниз', muscleGroup: 'Грудь', defaultSets: 3, defaultReps: 12, targetPercent: '60%' },
        { id: 'e38', name: 'Французский жим штанги стоя', muscleGroup: 'Трицепс', defaultSets: 4, defaultReps: 8 },
        { id: 'e39', name: 'Подъем гантелей на бицепс в скамье Скотта', muscleGroup: 'Бицепс', defaultSets: 4, defaultReps: 8 },
        { id: 'e40', name: 'Скручивания на пресс', muscleGroup: 'Пресс', defaultSets: 2, defaultReps: 50 },
      ]
    },
    {
      id: 'w3-d3',
      week: 3,
      day: 3,
      dayTitle: '3 Неделя — День 3 (Платформа / Жим 5х6 / Подтягивания)',
      exercises: [
        { id: 'e41', name: 'Жим платформы', muscleGroup: 'Ноги', defaultSets: 4, defaultReps: 8, targetPercent: '70%' },
        { id: 'e42', name: 'Жим штанги лежа', muscleGroup: 'Грудь', defaultSets: 5, defaultReps: 6, targetPercent: '80%' },
        { id: 'e43', name: 'Отжимания от брусьев', muscleGroup: 'Трицепс', defaultSets: 4, defaultReps: 8 },
        { id: 'e44', name: 'Подтягивания на перекладине (с отягощением)', muscleGroup: 'Спина', defaultSets: 4, defaultReps: 8 },
        { id: 'e45', name: 'Подъем ног согнутых в коленях в висе на перекладине', muscleGroup: 'Пресс', defaultSets: 4, defaultReps: 12 },
      ]
    },

    // 4 НЕДЕЛЯ
    {
      id: 'w4-d1',
      week: 4,
      day: 1,
      dayTitle: '4 Неделя — День 1 (Становая тяга 4х8 / Хаммер / Жим гантелей)',
      exercises: [
        { id: 'e46', name: 'Становая тяга', muscleGroup: 'Спина', defaultSets: 4, defaultReps: 8, targetPercent: '70%' },
        { id: 'e47', name: 'Жим в хаммере вверх', muscleGroup: 'Плечи', defaultSets: 3, defaultReps: 12, targetPercent: '60%' },
        { id: 'e48', name: 'Жим гантелей лежа', muscleGroup: 'Грудь', defaultSets: 4, defaultReps: 8 },
        { id: 'e49', name: 'Подъем гантелей на бицепс стоя', muscleGroup: 'Бицепс', defaultSets: 4, defaultReps: 12 },
        { id: 'e50', name: 'Скручивания на пресс', muscleGroup: 'Пресс', defaultSets: 2, defaultReps: 50 },
      ]
    },
    {
      id: 'w4-d2',
      week: 4,
      day: 2,
      dayTitle: '4 Неделя — День 2 (Кубковые приседания / Тяжелый жим 80%)',
      exercises: [
        { id: 'e51', name: 'Приседания кубковые', muscleGroup: 'Ноги', defaultSets: 4, defaultReps: 20 },
        { id: 'e52', name: 'Жим штанги лежа', muscleGroup: 'Грудь', defaultSets: 4, defaultReps: 4, targetPercent: '80%' },
        { id: 'e53', name: 'Отжимание от брусьев', muscleGroup: 'Трицепс', defaultSets: 4, defaultReps: 8 },
        { id: 'e54', name: 'Подтягивание на перекладине (с отягощением)', muscleGroup: 'Спина', defaultSets: 5, defaultReps: 6 },
        { id: 'e55', name: 'Подъем прямых ног в висе на перекладине', muscleGroup: 'Пресс', defaultSets: 4, defaultReps: 12 },
      ]
    },
    {
      id: 'w4-d3',
      week: 4,
      day: 3,
      dayTitle: '4 Неделя — День 3 (Финал цикла: Гиперэкстензия / Узкий жим / Махи)',
      exercises: [
        { id: 'e56', name: 'Гиперэкстензия', muscleGroup: 'Спина', defaultSets: 3, defaultReps: 12 },
        { id: 'e57', name: 'Жим штанги лежа узким хватом', muscleGroup: 'Трицепс', defaultSets: 4, defaultReps: 8, targetPercent: '70%' },
        { id: 'e58', name: 'Подъем гантелей через стороны', muscleGroup: 'Плечи', defaultSets: 4, defaultReps: 8 },
        { id: 'e59', name: 'Подъем штанги на бицепс стоя', muscleGroup: 'Бицепс', defaultSets: 3, defaultReps: 12 },
        { id: 'e60', name: 'Скручивания на пресс', muscleGroup: 'Пресс', defaultSets: 2, defaultReps: 50 },
      ]
    },
  ]
};

// All exercises in the 4-week program that have target percentage intensity ratios
export interface PercentageExerciseInfo {
  name: string;
  muscleGroup: MuscleGroup;
  percentRange: string;
}

export const PERCENTAGE_EXERCISES: PercentageExerciseInfo[] = [
  { name: 'Жим штанги лежа', muscleGroup: 'Грудь', percentRange: '80%' },
  { name: 'Приседания гаак', muscleGroup: 'Ноги', percentRange: '60%, 70%' },
  { name: 'Становая тяга', muscleGroup: 'Спина', percentRange: '70%, 80%' },
  { name: 'Румынская тяга', muscleGroup: 'Спина', percentRange: '80%' },
  { name: 'Жим платформы', muscleGroup: 'Ноги', percentRange: '70%' },
  { name: 'Жим в хаммере вверх', muscleGroup: 'Плечи', percentRange: '60%' },
  { name: 'Жим в хаммере вниз', muscleGroup: 'Грудь', percentRange: '60%, 70%' },
  { name: 'Жим штанги лежа узким хватом', muscleGroup: 'Трицепс', percentRange: '70%' },
  { name: 'Жим ногами на бицепс', muscleGroup: 'Ноги', percentRange: '60%' },
];

// Common exercise catalog for adding extra exercises on the fly
export const EXERCISE_CATALOG: { name: string; muscleGroup: MuscleGroup }[] = [
  { name: 'Жим штанги лежа', muscleGroup: 'Грудь' },
  { name: 'Приседания со штангой', muscleGroup: 'Ноги' },
  { name: 'Становая тяга', muscleGroup: 'Спина' },
  { name: 'Приседания гаак', muscleGroup: 'Ноги' },
  { name: 'Жим платформы', muscleGroup: 'Ноги' },
  { name: 'Приседания кубковые', muscleGroup: 'Ноги' },
  { name: 'Жим ногами на бицепс', muscleGroup: 'Ноги' },
  { name: 'Румынская тяга', muscleGroup: 'Спина' },
  { name: 'Тяга вертикального блока', muscleGroup: 'Спина' },
  { name: 'Тяга штанги в наклоне', muscleGroup: 'Спина' },
  { name: 'Гиперэкстензия', muscleGroup: 'Спина' },
  { name: 'Подтягивания на перекладине (с отягощением)', muscleGroup: 'Спина' },
  { name: 'Шраги со штангой', muscleGroup: 'Трапеции' },
  { name: 'Жим штанги стоя', muscleGroup: 'Плечи' },
  { name: 'Жим гантелей стоя', muscleGroup: 'Плечи' },
  { name: 'Жим Арнольда', muscleGroup: 'Плечи' },
  { name: 'Жим в хаммере вверх', muscleGroup: 'Плечи' },
  { name: 'Подъем гантелей через стороны', muscleGroup: 'Плечи' },
  { name: 'Разведение рук с гантелями стоя', muscleGroup: 'Плечи' },
  { name: 'Жим штанги лежа узким хватом', muscleGroup: 'Трицепс' },
  { name: 'Отжимания от брусьев (с отягощением)', muscleGroup: 'Трицепс' },
  { name: 'Жим к низу в блочном тренажере', muscleGroup: 'Трицепс' },
  { name: 'Французский жим штанги стоя', muscleGroup: 'Трицепс' },
  { name: 'Жим в хаммере вниз', muscleGroup: 'Грудь' },
  { name: 'Разведения гантелей лежа (бабочка)', muscleGroup: 'Грудь' },
  { name: 'Жим гантелей лежа', muscleGroup: 'Грудь' },
  { name: 'Подъем штанги на бицепс', muscleGroup: 'Бицепс' },
  { name: 'Подъем штанги на бицепс стоя', muscleGroup: 'Бицепс' },
  { name: 'Подъем гантелей на бицепс стоя', muscleGroup: 'Бицепс' },
  { name: 'Подъем гантелей на бицепс в скамье Скотта', muscleGroup: 'Бицепс' },
  { name: 'Скручивания на пресс', muscleGroup: 'Пресс' },
  { name: 'Подъем ног согнутых в коленях на пресс', muscleGroup: 'Пресс' },
  { name: 'Подъем прямых ног на пресс', muscleGroup: 'Пресс' },
  { name: 'Подъемы согнутых ног в висе (коленей)', muscleGroup: 'Пресс' },
];

// Initial demo history so charts, volume progression, and 1RM immediately show valuable data
export function getInitialDemoWorkouts(): WorkoutSession[] {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  return [
    {
      id: 'demo-w1-d1',
      title: '1 Неделя — День 1 (Ноги / Грудь / Руки)',
      programName: PDF_PROGRAM.title,
      weekNumber: 1,
      dayNumber: 1,
      date: new Date(now - 14 * dayMs).toISOString(),
      startTime: now - 14 * dayMs,
      endTime: now - 14 * dayMs + 3600 * 1000,
      durationSeconds: 3450,
      totalTonnage: 12420,
      totalSets: 17,
      totalReps: 184,
      status: 'completed',
      updatedAt: now - 14 * dayMs,
      notes: 'Отличный вводный день. На жиме штанги чувствуется запас.',
      exercises: [
        {
          id: 'ex-1',
          name: 'Приседания гаак',
          muscleGroup: 'Ноги',
          targetDescription: '3х12 (60%)',
          sets: [
            { id: 's1', setNumber: 1, weight: 80, reps: 12, completed: true },
            { id: 's2', setNumber: 2, weight: 85, reps: 12, completed: true },
            { id: 's3', setNumber: 3, weight: 85, reps: 12, completed: true },
          ]
        },
        {
          id: 'ex-2',
          name: 'Жим штанги лежа',
          muscleGroup: 'Грудь',
          targetDescription: '5х6 (80%)',
          sets: [
            { id: 's4', setNumber: 1, weight: 80, reps: 6, completed: true },
            { id: 's5', setNumber: 2, weight: 82.5, reps: 6, completed: true },
            { id: 's6', setNumber: 3, weight: 82.5, reps: 6, completed: true },
            { id: 's7', setNumber: 4, weight: 85, reps: 6, completed: true },
            { id: 's8', setNumber: 5, weight: 85, reps: 6, completed: true },
          ]
        },
        {
          id: 'ex-3',
          name: 'Разведения гантелей лежа (бабочка)',
          muscleGroup: 'Грудь',
          targetDescription: '3х12',
          sets: [
            { id: 's9', setNumber: 1, weight: 16, reps: 12, completed: true },
            { id: 's10', setNumber: 2, weight: 18, reps: 12, completed: true },
            { id: 's11', setNumber: 3, weight: 18, reps: 12, completed: true },
          ]
        },
        {
          id: 'ex-4',
          name: 'Подъем штанги на бицепс',
          muscleGroup: 'Бицепс',
          targetDescription: '4х8',
          sets: [
            { id: 's12', setNumber: 1, weight: 32.5, reps: 8, completed: true },
            { id: 's13', setNumber: 2, weight: 35, reps: 8, completed: true },
            { id: 's14', setNumber: 3, weight: 35, reps: 8, completed: true },
            { id: 's15', setNumber: 4, weight: 35, reps: 8, completed: true },
          ]
        },
        {
          id: 'ex-5',
          name: 'Скручивания на пресс',
          muscleGroup: 'Пресс',
          targetDescription: '2х50',
          sets: [
            { id: 's16', setNumber: 1, weight: 0, reps: 50, completed: true },
            { id: 's17', setNumber: 2, weight: 0, reps: 50, completed: true },
          ]
        }
      ]
    },
    {
      id: 'demo-w1-d2',
      title: '1 Неделя — День 2 (Тяга / Плечи / Брусья)',
      programName: PDF_PROGRAM.title,
      weekNumber: 1,
      dayNumber: 2,
      date: new Date(now - 11 * dayMs).toISOString(),
      startTime: now - 11 * dayMs,
      endTime: now - 11 * dayMs + 3800 * 1000,
      durationSeconds: 3720,
      totalTonnage: 14100,
      totalSets: 19,
      totalReps: 182,
      status: 'completed',
      updatedAt: now - 11 * dayMs,
      notes: 'Румынская тяга отлично растягивает бицепс бедра. На брусьях добавил блин 10 кг.',
      exercises: [
        {
          id: 'ex-6',
          name: 'Румынская тяга',
          muscleGroup: 'Спина',
          targetDescription: '5х10 (80%)',
          sets: [
            { id: 's18', setNumber: 1, weight: 90, reps: 10, completed: true },
            { id: 's19', setNumber: 2, weight: 95, reps: 10, completed: true },
            { id: 's20', setNumber: 3, weight: 100, reps: 10, completed: true },
            { id: 's21', setNumber: 4, weight: 100, reps: 10, completed: true },
            { id: 's22', setNumber: 5, weight: 100, reps: 10, completed: true },
          ]
        },
        {
          id: 'ex-7',
          name: 'Жим в хаммере вверх',
          muscleGroup: 'Плечи',
          targetDescription: '3х12 (60%)',
          sets: [
            { id: 's23', setNumber: 1, weight: 45, reps: 12, completed: true },
            { id: 's24', setNumber: 2, weight: 50, reps: 12, completed: true },
            { id: 's25', setNumber: 3, weight: 50, reps: 12, completed: true },
          ]
        },
        {
          id: 'ex-8',
          name: 'Отжимания от брусьев (с отягощением)',
          muscleGroup: 'Трицепс',
          targetDescription: '4х8',
          sets: [
            { id: 's26', setNumber: 1, weight: 10, reps: 8, completed: true },
            { id: 's27', setNumber: 2, weight: 12.5, reps: 8, completed: true },
            { id: 's28', setNumber: 3, weight: 15, reps: 8, completed: true },
            { id: 's29', setNumber: 4, weight: 15, reps: 8, completed: true },
          ]
        },
        {
          id: 'ex-9',
          name: 'Подъем гантелей на бицепс стоя',
          muscleGroup: 'Бицепс',
          targetDescription: '3х12',
          sets: [
            { id: 's30', setNumber: 1, weight: 14, reps: 12, completed: true },
            { id: 's31', setNumber: 2, weight: 14, reps: 12, completed: true },
            { id: 's32', setNumber: 3, weight: 14, reps: 12, completed: true },
          ]
        },
        {
          id: 'ex-10',
          name: 'Подъем ног согнутых в коленях на пресс',
          muscleGroup: 'Пресс',
          targetDescription: '4х15',
          sets: [
            { id: 's33', setNumber: 1, weight: 0, reps: 15, completed: true },
            { id: 's34', setNumber: 2, weight: 0, reps: 15, completed: true },
            { id: 's35', setNumber: 3, weight: 0, reps: 15, completed: true },
            { id: 's36', setNumber: 4, weight: 0, reps: 15, completed: true },
          ]
        }
      ]
    },
    {
      id: 'demo-w1-d3',
      title: '1 Неделя — День 3 (Платформа / Силовой жим / Спина)',
      programName: PDF_PROGRAM.title,
      weekNumber: 1,
      dayNumber: 3,
      date: new Date(now - 8 * dayMs).toISOString(),
      startTime: now - 8 * dayMs,
      endTime: now - 8 * dayMs + 3600 * 1000,
      durationSeconds: 3500,
      totalTonnage: 13800,
      totalSets: 18,
      totalReps: 172,
      status: 'completed',
      updatedAt: now - 8 * dayMs,
      notes: 'Жим 4х4 на 90 кг зашел очень уверенно! Сила растет.',
      exercises: [
        {
          id: 'ex-11',
          name: 'Жим платформы',
          muscleGroup: 'Ноги',
          targetDescription: '4х8 (70%)',
          sets: [
            { id: 's37', setNumber: 1, weight: 160, reps: 8, completed: true },
            { id: 's38', setNumber: 2, weight: 170, reps: 8, completed: true },
            { id: 's39', setNumber: 3, weight: 180, reps: 8, completed: true },
            { id: 's40', setNumber: 4, weight: 180, reps: 8, completed: true },
          ]
        },
        {
          id: 'ex-12',
          name: 'Жим штанги лежа',
          muscleGroup: 'Грудь',
          targetDescription: '4х4 (80%)',
          sets: [
            { id: 's41', setNumber: 1, weight: 87.5, reps: 4, completed: true },
            { id: 's42', setNumber: 2, weight: 90, reps: 4, completed: true },
            { id: 's43', setNumber: 3, weight: 90, reps: 4, completed: true },
            { id: 's44', setNumber: 4, weight: 92.5, reps: 4, completed: true },
          ]
        },
        {
          id: 'ex-13',
          name: 'Тяга вертикального блока',
          muscleGroup: 'Спина',
          targetDescription: '4х8',
          sets: [
            { id: 's45', setNumber: 1, weight: 60, reps: 8, completed: true },
            { id: 's46', setNumber: 2, weight: 65, reps: 8, completed: true },
            { id: 's47', setNumber: 3, weight: 65, reps: 8, completed: true },
            { id: 's48', setNumber: 4, weight: 70, reps: 8, completed: true },
          ]
        },
        {
          id: 'ex-14',
          name: 'Жим Арнольда',
          muscleGroup: 'Плечи',
          targetDescription: '4х8',
          sets: [
            { id: 's49', setNumber: 1, weight: 18, reps: 8, completed: true },
            { id: 's50', setNumber: 2, weight: 20, reps: 8, completed: true },
            { id: 's51', setNumber: 3, weight: 20, reps: 8, completed: true },
            { id: 's52', setNumber: 4, weight: 20, reps: 8, completed: true },
          ]
        },
        {
          id: 'ex-15',
          name: 'Скручивания на пресс',
          muscleGroup: 'Пресс',
          targetDescription: '2х50',
          sets: [
            { id: 's53', setNumber: 1, weight: 0, reps: 50, completed: true },
            { id: 's54', setNumber: 2, weight: 0, reps: 50, completed: true },
          ]
        }
      ]
    },
    {
      id: 'demo-w2-d1',
      title: '2 Неделя — День 1 (Спина / Ноги / Шраги)',
      programName: PDF_PROGRAM.title,
      weekNumber: 2,
      dayNumber: 1,
      date: new Date(now - 4 * dayMs).toISOString(),
      startTime: now - 4 * dayMs,
      endTime: now - 4 * dayMs + 3500 * 1000,
      durationSeconds: 3400,
      totalTonnage: 13950,
      totalSets: 19,
      totalReps: 224,
      status: 'completed',
      updatedAt: now - 4 * dayMs,
      notes: 'Шраги 80 кг зашли отлично. Хорошая изоляция бицепса.',
      exercises: [
        {
          id: 'ex-16',
          name: 'Гиперэкстензия',
          muscleGroup: 'Спина',
          targetDescription: '3х12',
          sets: [
            { id: 's55', setNumber: 1, weight: 15, reps: 12, completed: true },
            { id: 's56', setNumber: 2, weight: 20, reps: 12, completed: true },
            { id: 's57', setNumber: 3, weight: 20, reps: 12, completed: true },
          ]
        },
        {
          id: 'ex-17',
          name: 'Жим ногами на бицепс',
          muscleGroup: 'Ноги',
          targetDescription: '3х12 (60%)',
          sets: [
            { id: 's58', setNumber: 1, weight: 45, reps: 12, completed: true },
            { id: 's59', setNumber: 2, weight: 50, reps: 12, completed: true },
            { id: 's60', setNumber: 3, weight: 50, reps: 12, completed: true },
          ]
        },
        {
          id: 'ex-18',
          name: 'Жим в хаммере вниз',
          muscleGroup: 'Грудь',
          targetDescription: '4х8 (70%)',
          sets: [
            { id: 's61', setNumber: 1, weight: 65, reps: 8, completed: true },
            { id: 's62', setNumber: 2, weight: 70, reps: 8, completed: true },
            { id: 's63', setNumber: 3, weight: 70, reps: 8, completed: true },
            { id: 's64', setNumber: 4, weight: 72.5, reps: 8, completed: true },
          ]
        },
        {
          id: 'ex-19',
          name: 'Шраги со штангой',
          muscleGroup: 'Трапеции',
          targetDescription: '4х15',
          sets: [
            { id: 's65', setNumber: 1, weight: 70, reps: 15, completed: true },
            { id: 's66', setNumber: 2, weight: 80, reps: 15, completed: true },
            { id: 's67', setNumber: 3, weight: 80, reps: 15, completed: true },
            { id: 's68', setNumber: 4, weight: 85, reps: 15, completed: true },
          ]
        },
        {
          id: 'ex-20',
          name: 'Тяга вертикального блока на бицепс',
          muscleGroup: 'Бицепс',
          targetDescription: '5х10',
          sets: [
            { id: 's69', setNumber: 1, weight: 40, reps: 10, completed: true },
            { id: 's70', setNumber: 2, weight: 45, reps: 10, completed: true },
            { id: 's71', setNumber: 3, weight: 45, reps: 10, completed: true },
            { id: 's72', setNumber: 4, weight: 50, reps: 10, completed: true },
            { id: 's73', setNumber: 5, weight: 50, reps: 10, completed: true },
          ]
        }
      ]
    },
    {
      id: 'demo-w2-d2',
      title: '2 Неделя — День 2 (Кубковые приседания / Жим лежа / Плечи)',
      programName: PDF_PROGRAM.title,
      weekNumber: 2,
      dayNumber: 2,
      date: new Date(now - 1 * dayMs).toISOString(),
      startTime: now - 1 * dayMs,
      endTime: now - 1 * dayMs + 3600 * 1000,
      durationSeconds: 3550,
      totalTonnage: 14750,
      totalSets: 19,
      totalReps: 206,
      status: 'completed',
      updatedAt: now - 1 * dayMs,
      notes: 'Новый рекорд в жиме лежа — 87.5 кг на 6 повторений!',
      exercises: [
        {
          id: 'ex-21',
          name: 'Приседания кубковые',
          muscleGroup: 'Ноги',
          targetDescription: '4х20',
          sets: [
            { id: 's74', setNumber: 1, weight: 24, reps: 20, completed: true },
            { id: 's75', setNumber: 2, weight: 26, reps: 20, completed: true },
            { id: 's76', setNumber: 3, weight: 28, reps: 20, completed: true },
            { id: 's77', setNumber: 4, weight: 28, reps: 20, completed: true },
          ]
        },
        {
          id: 'ex-22',
          name: 'Жим штанги лежа',
          muscleGroup: 'Грудь',
          targetDescription: '5х6 (80%)',
          sets: [
            { id: 's78', setNumber: 1, weight: 82.5, reps: 6, completed: true },
            { id: 's79', setNumber: 2, weight: 85, reps: 6, completed: true },
            { id: 's80', setNumber: 3, weight: 85, reps: 6, completed: true },
            { id: 's81', setNumber: 4, weight: 87.5, reps: 6, completed: true },
            { id: 's82', setNumber: 5, weight: 87.5, reps: 6, completed: true },
          ]
        },
        {
          id: 'ex-23',
          name: 'Жим штанги стоя',
          muscleGroup: 'Плечи',
          targetDescription: '4х8',
          sets: [
            { id: 's83', setNumber: 1, weight: 45, reps: 8, completed: true },
            { id: 's84', setNumber: 2, weight: 47.5, reps: 8, completed: true },
            { id: 's85', setNumber: 3, weight: 50, reps: 8, completed: true },
            { id: 's86', setNumber: 4, weight: 50, reps: 8, completed: true },
          ]
        },
        {
          id: 'ex-24',
          name: 'Жим к низу в блочном тренажере',
          muscleGroup: 'Трицепс',
          targetDescription: '3х12',
          sets: [
            { id: 's87', setNumber: 1, weight: 30, reps: 12, completed: true },
            { id: 's88', setNumber: 2, weight: 35, reps: 12, completed: true },
            { id: 's89', setNumber: 3, weight: 35, reps: 12, completed: true },
          ]
        },
        {
          id: 'ex-25',
          name: 'Подъем прямых ног на пресс',
          muscleGroup: 'Пресс',
          targetDescription: '4х12',
          sets: [
            { id: 's90', setNumber: 1, weight: 0, reps: 12, completed: true },
            { id: 's91', setNumber: 2, weight: 0, reps: 12, completed: true },
            { id: 's92', setNumber: 3, weight: 0, reps: 12, completed: true },
            { id: 's93', setNumber: 4, weight: 0, reps: 12, completed: true },
          ]
        }
      ]
    }
  ];
}
