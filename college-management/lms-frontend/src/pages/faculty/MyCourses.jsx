import { useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import CourseCatalogView from '../../components/CourseCatalogView';

function FacultyMyCourses() {
  const { user } = useContext(AuthContext);

  return (
    <CourseCatalogView
      title="Teaching Courses"
      subtitle="Browse department courses and open syllabus details."
      detailBasePath="/faculty/courses"
      filterDepartment={user?.department}
    />
  );
}

export default FacultyMyCourses;
