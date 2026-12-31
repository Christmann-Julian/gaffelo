import { CourseProgressSchema } from '#database/schema'

export default class CourseProgress extends CourseProgressSchema {
  static table = 'course_progress'
}
