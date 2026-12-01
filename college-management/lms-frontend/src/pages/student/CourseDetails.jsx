import CourseDetailView from '../../components/CourseDetailView';

function StudentCourseDetails() {
  return (
    <CourseDetailView
      backPath="/student/courses"
      backLabel="Back to Course Catalog"
    />
  );
}

export default StudentCourseDetails;
