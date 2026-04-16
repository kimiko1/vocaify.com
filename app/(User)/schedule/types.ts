export type ScheduleLessonOption = {
  id: string;
  title: string;
  description: string | null;
  level: string;
  duration: number;
  price: number;
  maxStudents: number;
  language: {
    id: string;
    name: string;
    code: string;
  };
  category: {
    id: string;
    name: string;
    color: string | null;
  };
  teacher: {
    id: string;
    name: string | null;
  };
};
