import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import './Dashboard.css';

const ROLE_CONFIG = {
  bursar: {
    title: 'Bursar Dashboard',
    description: 'Manage fees, invoices, payments and financial records.',
    cards: [
      ['Fees collection', 'Track today’s payments'],
      ['Invoices', 'Generate and review invoices'],
      ['Student balances', 'Monitor outstanding balances'],
    ],
  },
  dos: {
    title: 'DOS Dashboard',
    description: 'Oversee academic records, student performance and departments.',
    cards: [
      ['Academic reports', 'Review term performance'],
      ['Students', 'Manage academic records'],
      ['Teachers', 'View teaching allocations'],
    ],
  },
  dod: {
    title: 'DOD Dashboard',
    description: 'Coordinate discipline, attendance and student welfare.',
    cards: [
      ['Attendance', 'Review daily attendance'],
      ['Discipline', 'Manage conduct records'],
      ['Student welfare', 'Track welfare activities'],
    ],
  },
  student: {
    title: 'Student Dashboard',
    description: 'Access your learning information, attendance and announcements.',
    cards: [
      ['My courses', 'View subjects and schedules'],
      ['Grades', 'Check academic results'],
      ['Attendance', 'Review attendance history'],
    ],
  },
  parent: {
    title: 'Parent Dashboard',
    description: 'Follow your child’s academic progress and school activities.',
    cards: [
      ['My children', 'View linked student profiles'],
      ['Academic progress', 'Review reports and grades'],
      ['Payments', 'Check fees and transactions'],
    ],
  },
  teacher: {
    title: 'Teacher Dashboard',
    description: 'Manage classes, lessons, attendance and assessments.',
    cards: [
      ['My classes', 'View assigned classes'],
      ['Attendance', 'Record student attendance'],
      ['Assessments', 'Create and review assessments'],
    ],
  },
  admin: {
    title: 'Administrator Dashboard',
    description: 'Manage users, roles, school settings and system operations.',
    cards: [
      ['Users', 'Manage school accounts'],
      ['Approvals', 'Review pending registrations'],
      ['Reports', 'View system reports'],
    ],
  },
};

const USERS_API_URL = 'http://localhost:5000/api/users';
const USER_ROLE_OPTIONS = ['Bursar', 'DOS', 'DOD', 'Student', 'Parent', 'Teacher', 'Admin'];
const TEACHER_CLASS_ASSIGNMENTS_KEY = 'teacher-class-assignment-store';
const CLASS_MODULES_KEY = 'teacher-class-module-store';
const PARENT_RECORD_ACCESS_KEY = 'parent-record-access';

async function fetchStudentPaymentDetails(student) {
  const studentId = student.sdms_code || student.student_id || student.id;
  const paymentsResponse = await fetch(
    `http://localhost:5000/api/students/${encodeURIComponent(studentId)}/payments`,
  );
  const data = await paymentsResponse.json().catch(() => ({}));
  if (!paymentsResponse.ok) {
    throw new Error(data.message || 'Failed to retrieve student payments');
  }

  const loadedStudent = data.student || student;
  let requiredFee = Number(loadedStudent.school_fees || student.school_fees || 0);
  const classId = loadedStudent.class_id || student.class_id;
  if (classId) {
    const directFeeResponse = await fetch(
      `http://localhost:5000/api/fees/${encodeURIComponent(classId)}`,
    );
    const feeData = await directFeeResponse.json().catch(() => ({}));
    if (directFeeResponse.ok) {
      requiredFee = Number(
        feeData.fee?.school_fees ??
        feeData.class?.school_fees ??
        feeData.data?.school_fees ??
        feeData.school_fees ??
        feeData.required_fee ??
        0,
      );
    }
  }
  if (!requiredFee) {
    const classesResponse = await fetch('http://localhost:5000/api/classes');
    const classesData = await classesResponse.json().catch(() => ({}));
    if (classesResponse.ok) {
      const matchingClass = (Array.isArray(classesData.classes) ? classesData.classes : [])
        .find((classRecord) =>
          String(classRecord.id) === String(classId) ||
          String(classRecord.class_name).trim().toLowerCase() ===
            String(loadedStudent.class_name || student.class_name || '').trim().toLowerCase(),
        );
      requiredFee = Number(matchingClass?.school_fees || 0);
    }
  }

  return {
    student: loadedStudent,
    payments: Array.isArray(data.payments) ? data.payments : [],
    requiredFee,
  };
}

export function Dashboard({ role: roleOverride }) {
  const { role } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState('');
  const [updatingRoleUserId, setUpdatingRoleUserId] = useState('');
  const [deletingUserId, setDeletingUserId] = useState('');
  const [usersNotice, setUsersNotice] = useState('');
  const [statusSelections, setStatusSelections] = useState({});
  const [roleSelections, setRoleSelections] = useState({});
  const [usersSearch, setUsersSearch] = useState('');
  const [usersPage, setUsersPage] = useState(1);
  const usersPerPage = 10;
  const [adminClasses, setAdminClasses] = useState([]);
  const [adminClassesLoading, setAdminClassesLoading] = useState(false);
  const [adminSummaryError, setAdminSummaryError] = useState('');
  const [teacherClassAssignments, setTeacherClassAssignments] = useState({});
  const [classModuleStore, setClassModuleStore] = useState({});
  const [teacherClassModal, setTeacherClassModal] = useState(null);
  const [selectedTeacherClass, setSelectedTeacherClass] = useState('');
  const [moduleSelections, setModuleSelections] = useState([]);
  const [moduleDraft, setModuleDraft] = useState('');
  const [moduleStoreError, setModuleStoreError] = useState('');
  const [assignedParent, setAssignedParent] = useState(null);
  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [classStudents, setClassStudents] = useState([]);
  const [classStudentsLoading, setClassStudentsLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [assigningStudent, setAssigningStudent] = useState(false);
  const [viewedParent, setViewedParent] = useState(null);
  const [parentStudents, setParentStudents] = useState([]);
  const [parentStudentsLoading, setParentStudentsLoading] = useState(false);
  const [showAssignedStudentsModal, setShowAssignedStudentsModal] = useState(false);
  const [assignedStudentsModalLoading, setAssignedStudentsModalLoading] = useState(false);
  const [assignedStudentsModalDetails, setAssignedStudentsModalDetails] = useState({});
  const [viewedStudent, setViewedStudent] = useState(null);
  const [studentPayments, setStudentPayments] = useState([]);
  const [studentPaymentsLoading, setStudentPaymentsLoading] = useState(false);
  const [studentRequiredFee, setStudentRequiredFee] = useState(0);
  const [selectedPaymentTerm, setSelectedPaymentTerm] = useState('Term 1');
  const normalizedRole = String(roleOverride || role || '').toLowerCase();
  const config = ROLE_CONFIG[normalizedRole];

  useEffect(() => {
    if (normalizedRole !== 'admin') return;

    const controller = new AbortController();
    const loadUsers = async () => {
      setUsersLoading(true);
      setUsersError('');

      try {
        const token =
          localStorage.getItem('authToken') ||
          sessionStorage.getItem('authToken');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await fetch(USERS_API_URL, {
          headers,
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.message || data.error || 'Unable to load users.');
        }

        setUsers(Array.isArray(data.users) ? data.users : []);
      } catch (error) {
        if (error.name === 'AbortError') return;
        setUsersError(
          error.message === 'Failed to fetch'
            ? 'Cannot reach the users API. Confirm the backend is running at http://localhost:5000.'
            : error.message,
        );
      } finally {
        if (!controller.signal.aborted) setUsersLoading(false);
      }
    };

    loadUsers();
    return () => controller.abort();
  }, [normalizedRole]);

  useEffect(() => {
    if (
      normalizedRole !== 'admin' ||
      !['/dashboard/admin', '/dashboard/admin/teacher-class'].includes(location.pathname)
    ) {
      return undefined;
    }

    const controller = new AbortController();
    const loadClasses = async () => {
      setAdminClassesLoading(true);
      setAdminSummaryError('');
      try {
        const response = await fetch('http://localhost:5000/api/classes', {
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || data.error || 'Unable to load classes.');
        }
        setAdminClasses(Array.isArray(data.classes) ? data.classes : []);
      } catch (error) {
        if (error.name === 'AbortError') return;
        setAdminClasses([]);
        setAdminSummaryError(
          error.message === 'Failed to fetch'
            ? 'Cannot reach the classes API.'
            : error.message,
        );
      } finally {
        if (!controller.signal.aborted) setAdminClassesLoading(false);
      }
    };

    loadClasses();
    return () => controller.abort();
  }, [normalizedRole, location.pathname]);

  useEffect(() => {
    if (
      normalizedRole !== 'admin' ||
      location.pathname !== '/dashboard/admin/teacher-class'
    ) return undefined;

    try {
      const assignmentData = JSON.parse(
        localStorage.getItem(TEACHER_CLASS_ASSIGNMENTS_KEY) || '{}',
      );
      const moduleData = JSON.parse(localStorage.getItem(CLASS_MODULES_KEY) || '{}');
      setTeacherClassAssignments(
        assignmentData && typeof assignmentData === 'object' ? assignmentData : {},
      );
      setClassModuleStore(
        moduleData && typeof moduleData === 'object' ? moduleData : {},
      );
    } catch (error) {
      setModuleStoreError(error.message || 'Unable to load stored class modules.');
    }
    return undefined;
  }, [normalizedRole, location.pathname]);

  useEffect(() => {
    if (normalizedRole !== 'parent') return undefined;

    let authUser = location.state?.user;
    if (!authUser) {
      try {
        authUser = JSON.parse(
          localStorage.getItem('authenticatedUser') ||
          sessionStorage.getItem('authenticatedUser') ||
          '{}',
        );
      } catch {
        authUser = {};
      }
    }

    const parentId =
      authUser?.parent_id ||
      authUser?.parentId ||
      authUser?.parent_code ||
      authUser?.parentCode ||
      authUser?.code ||
      authUser?.parent?.id ||
      authUser?.user_id ||
      authUser?.userId ||
      authUser?.id ||
      '';
    if (!parentId) {
      setParentStudents([]);
      setParentStudentsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const loadParentStudents = async () => {
      setParentStudentsLoading(true);
      try {
        const response = await fetch(
          `http://localhost:5000/api/parents/${encodeURIComponent(parentId)}/students`,
          {
            signal: controller.signal,
            cache: 'no-store',
          },
        );
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'Failed to retrieve assigned students');
        }
        setParentStudents(Array.isArray(data.students)
          ? data.students
          : Array.isArray(data.assigned_students)
            ? data.assigned_students
            : []);
      } catch (error) {
        if (error.name !== 'AbortError') setParentStudents([]);
      } finally {
        if (!controller.signal.aborted) setParentStudentsLoading(false);
      }
    };

    loadParentStudents();
    return () => controller.abort();
  }, [normalizedRole, location.state]);

  const openParentStudentsModal = async (parentUser) => {
    setViewedParent(parentUser);
    setParentStudents([]);
    setParentStudentsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/parents/${encodeURIComponent(parentUser.id)}/students`,
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve assigned students');
      }
      setParentStudents(
        Array.isArray(data.students)
          ? data.students
          : Array.isArray(data.assigned_students)
            ? data.assigned_students
            : [],
      );
    } catch (error) {
      setParentStudents([]);
      setUsersError(error.message === 'Failed to fetch'
        ? 'Cannot reach the parent students API.'
        : error.message);
    } finally {
      setParentStudentsLoading(false);
    }
  };

  const openStudentPayments = async (student) => {
    sessionStorage.setItem(
      PARENT_RECORD_ACCESS_KEY,
      JSON.stringify({
        studentId: '',
        studentName: '',
        enabled: false,
      }),
    );
    window.dispatchEvent(new Event('parent-record-access-change'));
    setViewedStudent(student);
    setStudentPayments([]);
    setStudentRequiredFee(0);
    setSelectedPaymentTerm('Term 1');
    setStudentPaymentsLoading(true);
    try {
      const { student: loadedStudent, payments, requiredFee } =
        await fetchStudentPaymentDetails(student);
      setViewedStudent(loadedStudent);
      setStudentPayments(payments);
      setStudentRequiredFee(requiredFee);
      updateParentRecordAccess(loadedStudent, payments, requiredFee, 'Term 1');
    } catch (error) {
      setStudentPayments([]);
      setUsersError(error.message === 'Failed to fetch'
        ? 'Cannot reach the student payments API.'
        : error.message);
    } finally {
      setStudentPaymentsLoading(false);
    }
  };

  const updateParentRecordAccess = (student, payments, requiredFee, term) => {
    const termPaid = payments.reduce(
      (total, payment) =>
        String(payment.term || '').trim().toLowerCase() === term.toLowerCase()
          ? total + Number(payment.paid_amount || 0)
          : total,
      0,
    );
    const termRequiredFee = Number(requiredFee || 0) / 3;
    const recordAccess = {
      studentId:
        student.sdms_code ||
        student.student_id ||
        student.id ||
        '',
      studentName:
        student.full_name ||
        student.full_names ||
        student.name ||
        '',
      enabled:
        termRequiredFee > 0 &&
        termPaid >= termRequiredFee * 0.75,
    };
    sessionStorage.setItem(
      PARENT_RECORD_ACCESS_KEY,
      JSON.stringify(recordAccess),
    );
    window.dispatchEvent(new Event('parent-record-access-change'));
  };

  const openAssignedStudentsModal = async () => {
    setShowAssignedStudentsModal(true);
    setAssignedStudentsModalLoading(true);
    setAssignedStudentsModalDetails({});
    const details = await Promise.all(
      parentStudents.map(async (student) => {
        const key = student.sdms_code || student.student_id || student.id;
        try {
          return {
            key,
            details: await fetchStudentPaymentDetails(student),
          };
        } catch (error) {
          return {
            key,
            details: {
              payments: [],
              requiredFee: 0,
              error: error.message,
            },
          };
        }
      }),
    );
    setAssignedStudentsModalDetails(
      details.reduce((current, item) => ({
        ...current,
        [item.key]: item.details,
      }), {}),
    );
    setAssignedStudentsModalLoading(false);
  };

  const openAssignedStudentModal = async (parentUser) => {
    setAssignedParent(parentUser);
    setSelectedClass(null);
    setClassStudents([]);
    setSelectedStudent(null);
    setClassesLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/classes');
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve classes');
      }
      setClasses(Array.isArray(data.classes) ? data.classes : []);
    } catch (error) {
      setClasses([]);
      setUsersError(error.message === 'Failed to fetch'
        ? 'Cannot reach the classes API.'
        : error.message);
    } finally {
      setClassesLoading(false);
    }
  };

  const loadClassStudents = async (classRecord) => {
    setSelectedClass(classRecord);
    setSelectedStudent(null);
    setClassStudentsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/classes/${encodeURIComponent(classRecord.id)}/students`,
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve students');
      }
      setClassStudents(Array.isArray(data.students) ? data.students : []);
    } catch (error) {
      setClassStudents([]);
      setUsersError(error.message === 'Failed to fetch'
        ? 'Cannot reach the students API.'
        : error.message);
    } finally {
      setClassStudentsLoading(false);
    }
  };

  const assignStudentToParent = async () => {
    if (!assignedParent || !selectedClass || !selectedStudent) return;

    setAssigningStudent(true);
    setUsersError('');
    setUsersNotice('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/parents/${encodeURIComponent(assignedParent.id)}/students`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            parent_id: assignedParent.id,
            student_id: selectedStudent,
          }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Failed to assign student');
      }
      setUsersNotice(data.message || 'Student assigned successfully.');
      setAssignedParent(null);
    } catch (error) {
      setUsersError(error.message === 'Failed to fetch'
        ? 'Cannot reach the parent-student assignment API.'
        : error.message);
    } finally {
      setAssigningStudent(false);
    }
  };

  const updateUserStatus = async (userId, status) => {
    setUpdatingUserId(userId);
    setUsersError('');
    setUsersNotice('');

    try {
      const token =
        localStorage.getItem('authToken') ||
        sessionStorage.getItem('authToken');
      const authenticatedUser =
        location.state?.user ||
        JSON.parse(
          localStorage.getItem('authenticatedUser') ||
          sessionStorage.getItem('authenticatedUser') ||
          'null',
        );
      const authenticatedRole =
        location.state?.role || authenticatedUser?.role || '';
      const response = await fetch(`http://localhost:5000/api/users/${encodeURIComponent(userId)}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(authenticatedRole ? { 'x-user-role': authenticatedRole } : {}),
        },
        body: JSON.stringify({ status }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to approve this user.');
      }

      setUsers((currentUsers) =>
        currentUsers.map((userRecord) =>
          userRecord.id === userId
            ? { ...userRecord, status: data.user?.status || status }
            : userRecord,
        ),
      );
      setUsersNotice(data.message || `User status changed to ${status}.`);
    } catch (error) {
      setUsersError(
        error.message === 'Failed to fetch'
          ? 'Cannot reach the users API. Confirm the backend is running at http://localhost:5000.'
          : error.message,
      );
    } finally {
      setUpdatingUserId('');
    }
  };

  const updateUserRole = async (userId, role) => {
    setUpdatingRoleUserId(userId);
    setUsersError('');
    setUsersNotice('');

    try {
      const token =
        localStorage.getItem('authToken') ||
        sessionStorage.getItem('authToken');
      const authenticatedUser =
        location.state?.user ||
        JSON.parse(
          localStorage.getItem('authenticatedUser') ||
          sessionStorage.getItem('authenticatedUser') ||
          'null',
        );
      const authenticatedRole =
        location.state?.role || authenticatedUser?.role || '';
      const response = await fetch(`http://localhost:5000/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(authenticatedRole ? { 'x-user-role': authenticatedRole } : {}),
        },
        body: JSON.stringify({ role }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to update this user role.');
      }

      setUsers((currentUsers) =>
        currentUsers.map((userRecord) =>
          userRecord.id === userId
            ? { ...userRecord, role: data.user?.role || role }
            : userRecord,
        ),
      );
      await Swal.fire({
        icon: 'success',
        title: 'Role updated successfully',
        text: data.message || `User role changed to ${role}.`,
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (error) {
      const message =
        error.message === 'Failed to fetch'
          ? 'Cannot reach the users API. Confirm the backend is running at http://localhost:5000.'
          : error.message;
      setUsersError(message);
      await Swal.fire({
        icon: 'error',
        title: 'Unable to update role',
        text: message,
        confirmButtonColor: '#dc3545',
      });
    } finally {
      setUpdatingRoleUserId('');
    }
  };

  const deleteUser = async (userRecord) => {
    const name = userRecord.full_name || userRecord.email || `user ${userRecord.id}`;
    const confirmation = await Swal.fire({
      title: 'Delete user?',
      text: `Delete ${name}? This cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      reverseButtons: true,
    });
    if (!confirmation.isConfirmed) return;

    setDeletingUserId(userRecord.id);
    setUsersError('');
    setUsersNotice('');

    try {
      const token =
        localStorage.getItem('authToken') ||
        sessionStorage.getItem('authToken');
      const authenticatedUser =
        location.state?.user ||
        JSON.parse(
          localStorage.getItem('authenticatedUser') ||
          sessionStorage.getItem('authenticatedUser') ||
          'null',
        );
      const authenticatedRole =
        location.state?.role || authenticatedUser?.role || '';
      const response = await fetch(`http://localhost:5000/api/users/${encodeURIComponent(userRecord.id)}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(authenticatedRole ? { 'x-user-role': authenticatedRole } : {}),
        },
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to delete this user.');
      }

      setUsers((currentUsers) =>
        currentUsers.filter((currentUser) => currentUser.id !== userRecord.id),
      );
      await Swal.fire({
        icon: 'success',
        title: 'User deleted successfully',
        text: data.message || '',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (error) {
      const message =
        error.message === 'Failed to fetch'
          ? 'Cannot reach the users API. Confirm the backend is running at http://localhost:5000.'
          : error.message;
      setUsersError(message);
      await Swal.fire({
        icon: 'error',
        title: 'Unable to delete user',
        text: message,
        confirmButtonColor: '#dc3545',
      });
    } finally {
      setDeletingUserId('');
    }
  };

  let user = location.state?.user;
  if (!user) {
    try {
      user = JSON.parse(
        localStorage.getItem('authenticatedUser') ||
        sessionStorage.getItem('authenticatedUser') ||
        '{}',
      );
    } catch {
      user = {};
    }
  }

  if (!config) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-shell">
          <h1>Dashboard unavailable</h1>
          <button type="button" onClick={() => navigate('/login')}>Return to login</button>
        </section>
      </main>
    );
  }

  const displayName = user.full_name || user.fullName || user.username || 'School account';
  const roleLabel = location.state?.role || normalizedRole;

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    localStorage.removeItem('authenticatedUser');
    sessionStorage.removeItem('authenticatedUser');
    navigate('/login', { replace: true });
  };

  const getClassLabel = (classId) => {
    const classRecord = adminClasses.find(
      (item) => String(item.id) === String(classId),
    );
    return classRecord?.class_name || classRecord?.name || classId || '-';
  };

  const openTeacherClassModal = (teacher, mode = 'assign') => {
    const assignedClass = teacherClassAssignments[String(teacher.id)] || '';
    setTeacherClassModal({
      teacherId: teacher.id,
      teacherName: teacher.full_name || teacher.email || teacher.id,
      mode,
    });
    setSelectedTeacherClass(assignedClass);
    setModuleSelections(
      assignedClass ? classModuleStore[String(assignedClass)] || [] : [],
    );
    setModuleDraft('');
    setModuleStoreError('');
  };

  const selectTeacherClass = (classId) => {
    setSelectedTeacherClass(classId);
    setModuleSelections(classId ? classModuleStore[String(classId)] || [] : []);
  };

  const addModule = () => {
    const moduleName = moduleDraft.trim();
    if (!moduleName) return;
    setModuleSelections((current) =>
      current.some(
        (module) => String(module).trim().toLowerCase() === moduleName.toLowerCase(),
      )
        ? current
        : [...current, moduleName],
    );
    setModuleDraft('');
  };

  const saveTeacherClass = () => {
    if (!teacherClassModal || !selectedTeacherClass) {
      setModuleStoreError('Select a class before saving.');
      return;
    }

    const nextAssignments = {
      ...teacherClassAssignments,
      [String(teacherClassModal.teacherId)]: String(selectedTeacherClass),
    };
    const nextModuleStore = {
      ...classModuleStore,
      [String(selectedTeacherClass)]: moduleSelections,
    };

    try {
      localStorage.setItem(
        TEACHER_CLASS_ASSIGNMENTS_KEY,
        JSON.stringify(nextAssignments),
      );
      localStorage.setItem(CLASS_MODULES_KEY, JSON.stringify(nextModuleStore));
      setTeacherClassAssignments(nextAssignments);
      setClassModuleStore(nextModuleStore);
      setTeacherClassModal(null);
      setModuleStoreError('');
    } catch (error) {
      setModuleStoreError(error.message || 'Unable to save the class assignment.');
    }
  };

  const isAdminUsersPage =
    normalizedRole === 'admin' &&
    ['/dashboard/admin/users', '/dashboard/admin/parent-student'].includes(location.pathname);
  const isParentStudentPage =
    normalizedRole === 'admin' && location.pathname === '/dashboard/admin/parent-student';
  const isTeacherClassPage =
    normalizedRole === 'admin' && location.pathname === '/dashboard/admin/teacher-class';
  const isParentStudentsPage =
    normalizedRole === 'parent' && location.pathname === '/dashboard/parent/students';
  const isParentDashboardPage =
    normalizedRole === 'parent' && location.pathname === '/dashboard/parent';
  const isParentPaymentsPage =
    normalizedRole === 'parent' && location.pathname === '/dashboard/parent/payments';
  const roleFilteredUsers = isParentStudentPage
    ? users.filter((userRecord) =>
        String(userRecord.role || '').trim().toLowerCase() === 'parent',
      )
    : isTeacherClassPage
      ? users.filter((userRecord) =>
          String(userRecord.role || '').trim().toLowerCase() === 'teacher',
        )
      : users;
  const displayedUsers = roleFilteredUsers.filter((userRecord) => {
    const query = usersSearch.trim().toLowerCase();
    if (!query) return true;
    return [
      userRecord.id,
      userRecord.full_name,
      userRecord.phone_number,
      userRecord.email,
      userRecord.role,
      userRecord.status,
    ].some((value) =>
      String(value || '').trim().toLowerCase().includes(query),
    );
  });
  const usersTotalPages = Math.max(1, Math.ceil(displayedUsers.length / usersPerPage));
  const safeUsersPage = Math.min(usersPage, usersTotalPages);
  const usersStartIndex = (safeUsersPage - 1) * usersPerPage;
  const visibleUsers = displayedUsers.slice(usersStartIndex, usersStartIndex + usersPerPage);
  const countUsersByRole = (role) =>
    users.filter(
      (userRecord) =>
        String(userRecord.role || '').trim().toLowerCase() === role,
    ).length;
  const approvedUsersCount = users.filter(
    (userRecord) =>
      String(userRecord.status || '').trim().toLowerCase() === 'approved',
  ).length;
  const pendingUsersCount = users.filter(
    (userRecord) =>
      String(userRecord.status || '').trim().toLowerCase() === 'pending',
  ).length;
  const userTotals = [
    ['Users', usersLoading ? '...' : usersError ? '—' : users.length],
    ['Parents', usersLoading ? '...' : usersError ? '—' : countUsersByRole('parent')],
    ['Teachers', usersLoading ? '...' : usersError ? '—' : countUsersByRole('teacher')],
    ['Approved users', usersLoading ? '...' : usersError ? '—' : approvedUsersCount],
    ['Pending users', usersLoading ? '...' : usersError ? '—' : pendingUsersCount],
    ['Classes', adminClassesLoading ? '...' : adminSummaryError ? '—' : adminClasses.length],
  ];

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        {!isAdminUsersPage && !isParentStudentsPage && !isParentPaymentsPage && (
          <>
            <header className="dashboard-header">
              <div>
                <p className="dashboard-role">{roleLabel}</p>
                <h1>{config.title}</h1>
                <p>{config.description}</p>
              </div>
              <button type="button" className="dashboard-logout" onClick={handleLogout}>
                Sign out
              </button>
            </header>

            <div className="dashboard-welcome">
              <span>Welcome,</span>
              <strong>{displayName}</strong>
            </div>

            {normalizedRole === 'admin' && location.pathname === '/dashboard/admin' && (
              <section className="admin-totals" aria-labelledby="admin-totals-title">
                <div className="admin-totals-heading">
                  <p className="users-kicker">System overview</p>
                  <h2 id="admin-totals-title">Dashboard totals</h2>
                </div>
                {(usersError || adminSummaryError) && (
                  <p className="admin-totals-error" role="alert">
                    {usersError || adminSummaryError}
                  </p>
                )}
                <div className="admin-totals-grid">
                  {userTotals.map(([label, count]) => (
                    <article className="admin-total-card" key={label}>
                      <span>{label}</span>
                      <strong>{count}</strong>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {(normalizedRole !== 'admin' ||
              !['/dashboard/admin', '/dashboard/admin/teacher-class'].includes(location.pathname)) && (
              <div className="dashboard-grid">
                {config.cards.map(([title, description]) => (
                  <article className="dashboard-card" key={title}>
                    <h2>{title}</h2>
                    <p>{description}</p>
                    <button
                      type="button"
                      onClick={() => {
                        if (normalizedRole === 'parent' && title === 'My children') {
                          navigate('/dashboard/parent/students');
                        }
                      }}
                    >
                      {normalizedRole === 'parent' && title === 'My children'
                        ? 'View assigned students'
                        : 'Open'}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {normalizedRole === 'parent' && isParentStudentsPage && (
          <section className="users-panel" aria-labelledby="parent-students-title">
            <div className="users-panel-header">
              <div>
                <p className="users-kicker">My students</p>
                <h2 id="parent-students-title">Assigned students</h2>
              </div>
              <strong className="users-count">
                {parentStudentsLoading
                  ? 'Loading...'
                  : `${parentStudents.length} student${parentStudents.length === 1 ? '' : 's'}`}
              </strong>
              <button
                type="button"
                className="approve-user"
                onClick={openAssignedStudentsModal}
              >
                Assigned students
              </button>
            </div>
            {parentStudentsLoading ? (
              <p className="users-empty">Loading assigned students...</p>
            ) : parentStudents.length === 0 ? (
              <p className="users-empty">No assigned students found.</p>
            ) : (
              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>SDMS code</th>
                      <th>Full name</th>
                      <th>Class</th>
                      <th>Email</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parentStudents.map((student, index) => (
                      <tr key={student.sdms_code || student.student_id || student.id || index}>
                        <td data-label="SDMS code">
                          {student.sdms_code || student.student_id || student.id || '-'}
                        </td>
                        <td data-label="Full name">
                          {student.full_name || student.full_names || '-'}
                        </td>
                        <td data-label="Class">
                          {student.class_name || student.class_id || '-'}
                        </td>
                        <td data-label="Email">{student.email || '-'}</td>
                        <td data-label="Action">
                          <div className="status-action">
                            <button
                              type="button"
                              className="approve-user"
                              onClick={() => openStudentPayments(student)}
                            >
                              View payments
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {showAssignedStudentsModal && (
              <div
                className="bursar-modal-backdrop"
                role="presentation"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setShowAssignedStudentsModal(false);
                }}
              >
                <section
                  className="bursar-class-modal bursar-payment-history-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="assigned-students-modal-title"
                >
                  <div className="bursar-modal-header">
                    <h2 id="assigned-students-modal-title">Assigned students and payments</h2>
                    <button
                      type="button"
                      className="bursar-modal-close"
                      aria-label="Close assigned students"
                      onClick={() => setShowAssignedStudentsModal(false)}
                    >
                      ×
                    </button>
                  </div>
                  {assignedStudentsModalLoading ? (
                    <p className="bursar-empty">Loading assigned students and payments...</p>
                  ) : parentStudents.length === 0 ? (
                    <p className="bursar-empty">No assigned students found.</p>
                  ) : (
                    <div className="assigned-students-modal-content">
                      {parentStudents.map((student, index) => {
                        const key = student.sdms_code || student.student_id || student.id || index;
                        const paymentDetails = assignedStudentsModalDetails[key];
                        const payments = paymentDetails?.payments || [];
                        const paidAmount = payments.reduce(
                          (total, payment) => total + Number(payment.paid_amount || 0),
                          0,
                        );
                        const requiredFee = Number(paymentDetails?.requiredFee || 0);
                        return (
                          <article className="assigned-student-payment-block" key={key}>
                            <h3>
                              {student.full_name || student.full_names || '-'}
                              {' - '}
                              {student.sdms_code || student.student_id || student.id || '-'}
                            </h3>
                            <p>
                              Class: {student.class_name || student.class_id || '-'} |
                              {' '}Email: {student.email || '-'}
                            </p>
                            <div className="status-action assigned-student-record-actions">
                              <button
                                type="button"
                                className="approve-user"
                                onClick={() =>
                                  document
                                    .getElementById(`assigned-student-payment-${key}`)
                                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                                }
                              >
                                View payments
                              </button>
                            </div>
                            <div id={`assigned-student-payment-${key}`}>
                            {paymentDetails?.error ? (
                              <p className="bursar-empty">{paymentDetails.error}</p>
                            ) : (
                              <>
                                <div className="bursar-stat-grid">
                                  <article className="fee-summary-required">
                                    <span>Required fee</span>
                                    <strong>RWF {requiredFee.toLocaleString('en-US')}</strong>
                                  </article>
                                  <article className="fee-summary-paid">
                                    <span>Paid amount</span>
                                    <strong>RWF {paidAmount.toLocaleString('en-US')}</strong>
                                  </article>
                                  <article className="fee-summary-unpaid">
                                    <span>Unpaid amount</span>
                                    <strong>
                                      RWF {Math.max(requiredFee - paidAmount, 0).toLocaleString('en-US')}
                                    </strong>
                                  </article>
                                </div>
                                {payments.length === 0 ? (
                                  <p className="bursar-empty">No recorded payments found.</p>
                                ) : (
                                  <div className="bursar-table-wrap">
                                    <table className="bursar-table">
                                      <thead>
                                        <tr>
                                          <th>Payment ID</th>
                                          <th>Amount</th>
                                          <th>Term</th>
                                          <th>Academic year</th>
                                          <th>REAM/Paper</th>
                                          <th>School Badge</th>
                                          <th>Student Card</th>
                                          <th>Discipline Card</th>
                                          <th>Toilet Paper</th>
                                          <th>Plate with Fork</th>
                                          <th>Created at</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {payments.map((payment) => (
                                          <tr key={payment.id}>
                                            <td>{payment.id}</td>
                                            <td>RWF {Number(payment.paid_amount || 0).toLocaleString('en-US')}</td>
                                            <td>{payment.term || '-'}</td>
                                            <td>{payment.academic_year || payment.year || '-'}</td>
                                            <td>{payment.ream_paper_status || payment.payment_details?.ream_paper_status || '-'}</td>
                                            <td>{payment.school_badge_status || payment.payment_details?.school_badge_status || '-'}</td>
                                            <td>{payment.student_card_status || payment.payment_details?.student_card_status || '-'}</td>
                                            <td>{payment.discipline_card_status || payment.payment_details?.discipline_card_status || '-'}</td>
                                            <td>{payment.toilet_paper_status || payment.payment_details?.toilet_paper_status || '-'}</td>
                                            <td>{payment.plate_with_fork_status || payment.payment_details?.plate_with_fork_status || '-'}</td>
                                            <td>{payment.created_at ? new Date(payment.created_at).toLocaleString() : '-'}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </>
                            )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            )}
          </section>
        )}

        {normalizedRole === 'parent' && isParentDashboardPage && (
          <section className="users-panel" aria-labelledby="parent-dashboard-students-title">
            <div className="users-panel-header">
              <div>
                <p className="users-kicker">My students</p>
                <h2 id="parent-dashboard-students-title">Assigned students</h2>
              </div>
              <strong className="users-count">
                {parentStudentsLoading
                  ? 'Loading...'
                  : `${parentStudents.length} student${parentStudents.length === 1 ? '' : 's'}`}
              </strong>
            </div>
            {parentStudentsLoading ? (
              <p className="users-empty">Loading assigned students...</p>
            ) : parentStudents.length === 0 ? (
              <p className="users-empty">No assigned students found.</p>
            ) : (
              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>SDMS code</th>
                      <th>Full name</th>
                      <th>Class</th>
                      <th>Email</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parentStudents.map((student, index) => (
                      <tr key={student.sdms_code || student.student_id || student.id || index}>
                        <td data-label="SDMS code">
                          {student.sdms_code || student.student_id || student.id || '-'}
                        </td>
                        <td data-label="Full name">
                          {student.full_name || student.full_names || '-'}
                        </td>
                        <td data-label="Class">
                          {student.class_name || student.class_id || '-'}
                        </td>
                        <td data-label="Email">{student.email || '-'}</td>
                        <td data-label="Action">
                          <button
                            type="button"
                            className="approve-user"
                            onClick={() => openStudentPayments(student)}
                          >
                            View payments
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {viewedStudent && (
          <div
            className="bursar-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setViewedStudent(null);
            }}
          >
            <section
              className="bursar-class-modal bursar-payment-history-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="student-payments-title"
            >
              <div className="bursar-modal-header">
                <h2 id="student-payments-title">
                  Fees and payments - {viewedStudent.full_name || viewedStudent.sdms_code}
                </h2>
                <button
                  type="button"
                  className="bursar-modal-close"
                  aria-label="Close student payments"
                  onClick={() => setViewedStudent(null)}
                >
                  ×
                </button>
              </div>
              {studentPaymentsLoading ? (
                <p className="bursar-empty">Loading payments...</p>
              ) : (
                <>
                  <div className="payment-term-tabs" aria-label="Select payment term">
                    {['Term 1', 'Term 2', 'Term 3'].map((term) => (
                      <button
                        key={term}
                        type="button"
                        className={selectedPaymentTerm === term ? 'active' : ''}
                        onClick={() => {
                          setSelectedPaymentTerm(term);
                          updateParentRecordAccess(
                            viewedStudent,
                            studentPayments,
                            studentRequiredFee,
                            term,
                          );
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                  <div className="bursar-stat-grid">
                    <article className="fee-summary-required">
                      <span>Required fee</span>
                      <strong>
                        RWF {studentRequiredFee.toLocaleString('en-US')}
                      </strong>
                    </article>
                    <article className="fee-summary-paid">
                      <span>Paid amount</span>
                      <strong>
                        RWF {studentPayments.reduce(
                          (total, payment) =>
                            String(payment.term || '').trim().toLowerCase() === selectedPaymentTerm.toLowerCase()
                              ? total + Number(payment.paid_amount || 0)
                              : total,
                          0,
                        ).toLocaleString('en-US')}
                      </strong>
                    </article>
                    <article className="fee-summary-unpaid">
                      <span>Unpaid amount</span>
                      <strong>
                        RWF {(() => {
                          const paidFee = studentPayments.reduce(
                            (total, payment) =>
                              String(payment.term || '').trim().toLowerCase() === selectedPaymentTerm.toLowerCase()
                                ? total + Number(payment.paid_amount || 0)
                                : total,
                            0,
                          );
                          return Math.max(studentRequiredFee - paidFee, 0).toLocaleString('en-US');
                        })()}
                      </strong>
                    </article>
                  </div>
                  {studentPayments.filter((payment) => String(payment.term || '').trim().toLowerCase() === selectedPaymentTerm.toLowerCase()).length === 0 ? (
                    <p className="bursar-empty">No {selectedPaymentTerm} payments found for this student.</p>
                  ) : (
                    <div className="bursar-table-wrap">
                      <table className="bursar-table">
                        <thead>
                          <tr>
                            <th>Payment ID</th>
                            <th>Paid Amount</th>
                            <th>Term</th>
                            <th>Academic year</th>
                            <th>REAM/Paper</th>
                            <th>School Badge</th>
                            <th>Student Card</th>
                            <th>Discipline Card</th>
                            <th>Toilet Paper</th>
                            <th>Plate with Fork</th>
                            <th>Created at</th>
                          </tr>
                        </thead>
                        <tbody>
                          {studentPayments
                            .filter((payment) => String(payment.term || '').trim().toLowerCase() === selectedPaymentTerm.toLowerCase())
                            .map((payment) => (
                            <tr key={payment.id}>
                              <td>{payment.id}</td>
                              <td>RWF {Number(payment.paid_amount || 0).toLocaleString('en-US')}</td>
                              <td>{payment.term || '-'}</td>
                              <td>{payment.academic_year || payment.year || '-'}</td>
                              <td>{payment.ream_paper_status || payment.payment_details?.ream_paper_status || '-'}</td>
                              <td>{payment.school_badge_status || payment.payment_details?.school_badge_status || '-'}</td>
                              <td>{payment.student_card_status || payment.payment_details?.student_card_status || '-'}</td>
                              <td>{payment.discipline_card_status || payment.payment_details?.discipline_card_status || '-'}</td>
                              <td>{payment.toilet_paper_status || payment.payment_details?.toilet_paper_status || '-'}</td>
                              <td>{payment.plate_with_fork_status || payment.payment_details?.plate_with_fork_status || '-'}</td>
                              <td>{payment.created_at ? new Date(payment.created_at).toLocaleString() : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        {normalizedRole === 'parent' && isParentPaymentsPage && (
          <section className="users-panel" aria-labelledby="parent-payments-title">
            <div className="users-panel-header">
              <div>
                <p className="users-kicker">Payments</p>
                <h2 id="parent-payments-title">Student payments</h2>
              </div>
            </div>
            {parentStudentsLoading ? (
              <p className="users-empty">Loading student payments...</p>
            ) : parentStudents.length === 0 ? (
              <p className="users-empty">No student payment records found.</p>
            ) : (
              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>SDMS code</th>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parentStudents.map((student, index) => (
                      <tr key={student.sdms_code || student.id || index}>
                        <td>{student.sdms_code || student.student_id || student.id || '-'}</td>
                        <td>{student.full_name || student.full_names || '-'}</td>
                        <td>{student.class_name || student.class_id || '-'}</td>
                        <td>
                          <button
                            type="button"
                            className="approve-user"
                            onClick={() => openStudentPayments(student)}
                          >
                            View payments
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {normalizedRole === 'admin' && location.pathname !== '/dashboard/admin' && (
          <section className="users-panel" aria-labelledby="users-title">
            <div className="users-panel-header">
              <div>
                <p className="users-kicker">System users</p>
                <h2 id="users-title">
                  {isParentStudentPage ? 'All parents' : 'All registered users'}
                </h2>
              </div>
              <input
                type="search"
                className="users-search"
                value={usersSearch}
                onChange={(event) => {
                  setUsersSearch(event.target.value);
                  setUsersPage(1);
                }}
                placeholder="Search users"
                aria-label="Search users"
              />
              <strong className="users-count">
                {usersLoading
                  ? 'Loading...'
                  : `${displayedUsers.length} ${isParentStudentPage ? 'parent' : isTeacherClassPage ? 'teacher' : 'user'}${displayedUsers.length === 1 ? '' : 's'}`}
              </strong>
            </div>

            {usersError && <div className="users-error" role="alert">{usersError}</div>}
            {usersNotice && !usersError && (
              <div className="users-success" role="status">{usersNotice}</div>
            )}

            {!usersLoading && !usersError && displayedUsers.length === 0 && (
              <p className="users-empty">
                {isParentStudentPage
                  ? 'No registered parents found.'
                  : isTeacherClassPage
                    ? 'No registered teachers found.'
                    : 'No registered users found.'}
              </p>
            )}

            {!usersLoading && displayedUsers.length > 0 && (
              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>
                        {isParentStudentPage
                          ? 'Status'
                          : isTeacherClassPage
                            ? 'Assigned class'
                            : 'Action'}
                      </th>
                      <th>
                        {isParentStudentPage
                          ? 'Assigned student'
                          : isTeacherClassPage
                            ? 'View class'
                            : 'Status'}
                      </th>
                      {isTeacherClassPage && <th>View module</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleUsers.map((userRecord) => (
                      <tr key={userRecord.id}>
                        <td data-label="ID">{userRecord.id}</td>
                        <td data-label="Full name">{userRecord.full_name || '-'}</td>
                        <td data-label="Phone">{userRecord.phone_number || '-'}</td>
                        <td data-label="Email">{userRecord.email || '-'}</td>
                        <td data-label="Role">
                          <span className="user-role">{userRecord.role || '-'}</span>
                        </td>
                        <td data-label={isTeacherClassPage ? 'Assigned class' : 'Action'}>
                          {isTeacherClassPage ? (
                            <button
                              type="button"
                              className="approve-user"
                              onClick={() => openTeacherClassModal(userRecord, 'assign')}
                            >
                              Assigned class
                            </button>
                          ) : isParentStudentPage ? (
                            <span className={`user-status ${String(userRecord.status || '').toLowerCase()}`}>
                              {userRecord.status || '-'}
                            </span>
                          ) : (
                            <div className="status-action">
                              <select
                                value={
                                  roleSelections[userRecord.id] ||
                                  USER_ROLE_OPTIONS.find(
                                    (option) =>
                                      option.toLowerCase() ===
                                      String(userRecord.role || '').trim().toLowerCase(),
                                  ) ||
                                  'Student'
                                }
                                onChange={(event) =>
                                  setRoleSelections((current) => ({
                                    ...current,
                                    [userRecord.id]: event.target.value,
                                  }))
                                }
                                aria-label={`Role for ${userRecord.full_name || userRecord.id}`}
                              >
                                {USER_ROLE_OPTIONS.map((roleOption) => (
                                  <option key={roleOption} value={roleOption}>
                                    {roleOption}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                className="approve-user role-update-button"
                                onClick={() =>
                                  updateUserRole(
                                    userRecord.id,
                                    roleSelections[userRecord.id] ||
                                      USER_ROLE_OPTIONS.find(
                                        (option) =>
                                          option.toLowerCase() ===
                                          String(userRecord.role || '').trim().toLowerCase(),
                                      ) ||
                                      'Student',
                                  )
                                }
                                disabled={updatingRoleUserId === userRecord.id}
                              >
                                {updatingRoleUserId === userRecord.id ? 'Saving...' : 'Update'}
                              </button>
                            </div>
                          )}
                        </td>
                        <td data-label={isTeacherClassPage ? 'View class' : isParentStudentPage ? 'Assigned student' : 'Status'}>
                          {isTeacherClassPage ? (
                            <button
                              type="button"
                              className="approve-user"
                              onClick={() => openTeacherClassModal(userRecord, 'view')}
                            >
                              View class
                            </button>
                          ) : isParentStudentPage ? (
                            <div className="status-action">
                              <button
                                type="button"
                                className="approve-user status-update-button"
                                onClick={() => openAssignedStudentModal(userRecord)}
                              >
                                Assigned student
                              </button>
                              <button
                                type="button"
                                className="approve-user"
                                onClick={() => openParentStudentsModal(userRecord)}
                              >
                                View student
                              </button>
                            </div>
                          ) : (
                            <div className="status-action">
                              <span className={`user-status ${String(userRecord.status || '').toLowerCase()}`}>
                                {userRecord.status || '-'}
                              </span>
                              <select
                                value={statusSelections[userRecord.id] || userRecord.status || 'Pending'}
                                onChange={(event) =>
                                  setStatusSelections((current) => ({
                                    ...current,
                                    [userRecord.id]: event.target.value,
                                  }))
                                }
                                aria-label={`Status for ${userRecord.full_name || userRecord.id}`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Active">Active</option>
                              </select>
                              <button
                                type="button"
                                className="approve-user"
                                onClick={() =>
                                  updateUserStatus(
                                    userRecord.id,
                                    statusSelections[userRecord.id] || userRecord.status || 'Pending',
                                  )
                                }
                                disabled={updatingUserId === userRecord.id}
                              >
                                {updatingUserId === userRecord.id ? 'Saving...' : 'Update'}
                              </button>
                              <button
                                type="button"
                                className="approve-user delete-user-button"
                                onClick={() => deleteUser(userRecord)}
                                disabled={deletingUserId === userRecord.id}
                              >
                                {deletingUserId === userRecord.id ? 'Deleting...' : 'Delete'}
                              </button>
                            </div>
                          )}
                        </td>
                        {isTeacherClassPage && (
                          <td data-label="View module">
                            <button
                              type="button"
                              className="approve-user"
                              onClick={() => openTeacherClassModal(userRecord, 'modules')}
                            >
                              View module
                            </button>
                          </td>
                        )}

                        {teacherClassModal &&
                          teacherClassModal.teacherId === userRecord.id && (
                          <div
                            className="bursar-modal-backdrop"
                            role="presentation"
                            onMouseDown={(event) => {
                              if (event.target === event.currentTarget) setTeacherClassModal(null);
                            }}
                          >
                            <section
                              className="bursar-class-modal teacher-class-modal"
                              role="dialog"
                              aria-modal="true"
                              aria-labelledby="teacher-class-modal-title"
                            >
                              <div className="bursar-modal-header">
                                <h2 id="teacher-class-modal-title">
                                  {teacherClassModal.mode === 'assign'
                                    ? `Assign class and modules - ${teacherClassModal.teacherName}`
                                    : teacherClassModal.mode === 'modules'
                                      ? `Stored modules - ${teacherClassModal.teacherName}`
                                      : `Assigned class - ${teacherClassModal.teacherName}`}
                                </h2>
                                <button
                                  type="button"
                                  className="bursar-modal-close"
                                  aria-label="Close teacher class"
                                  onClick={() => setTeacherClassModal(null)}
                                >
                                  ×
                                </button>
                              </div>

                              {moduleStoreError && <p className="users-error" role="alert">{moduleStoreError}</p>}
                              {adminSummaryError && <p className="users-error" role="alert">{adminSummaryError}</p>}

                              {teacherClassModal.mode === 'assign' ? (
                                <>
                                  <label className="teacher-class-field">
                                    Select class
                                    <select
                                      value={selectedTeacherClass}
                                      onChange={(event) => selectTeacherClass(event.target.value)}
                                    >
                                      <option value="">Select a class</option>
                                      {adminClasses.map((classRecord) => (
                                        <option key={classRecord.id} value={classRecord.id}>
                                          {classRecord.class_name || classRecord.name || classRecord.id}
                                        </option>
                                      ))}
                                    </select>
                                  </label>

                                  {selectedTeacherClass && (
                                    <div className="teacher-class-module-section">
                                      <h3>Modules stored for {getClassLabel(selectedTeacherClass)}</h3>
                                      <div className="teacher-class-add-module">
                                        <input
                                          type="text"
                                          value={moduleDraft}
                                          onChange={(event) => setModuleDraft(event.target.value)}
                                          onKeyDown={(event) => {
                                            if (event.key === 'Enter') {
                                              event.preventDefault();
                                              addModule();
                                            }
                                          }}
                                          placeholder="Add a module name"
                                          aria-label="Add a module name"
                                        />
                                        <button type="button" className="approve-user" onClick={addModule}>
                                          Add module
                                        </button>
                                      </div>
                                      {moduleSelections.length === 0 ? (
                                        <p className="bursar-empty">No modules stored for this class yet.</p>
                                      ) : (
                                        <div className="teacher-class-module-list">
                                          {moduleSelections.map((moduleName) => (
                                            <label key={moduleName}>
                                              <input
                                                type="checkbox"
                                                checked
                                                onChange={() =>
                                                  setModuleSelections((current) =>
                                                    current.filter((item) => item !== moduleName),
                                                  )
                                                }
                                              />
                                              {moduleName}
                                            </label>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  <div className="bursar-modal-actions">
                                    <button
                                      type="button"
                                      className="bursar-modal-cancel"
                                      onClick={() => setTeacherClassModal(null)}
                                    >
                                      Cancel
                                    </button>
                                    <button type="button" className="approve-user" onClick={saveTeacherClass}>
                                      Save class and modules
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <>
                                  {!selectedTeacherClass ? (
                                    <p className="bursar-empty">No class has been assigned to this teacher.</p>
                                  ) : (
                                    <>
                                      <p>
                                        <strong>Class:</strong> {getClassLabel(selectedTeacherClass)}
                                      </p>
                                      <h3>Stored modules</h3>
                                      {(classModuleStore[String(selectedTeacherClass)] || []).length === 0 ? (
                                        <p className="bursar-empty">No modules stored for this class.</p>
                                      ) : (
                                        <ul className="teacher-class-module-read-list">
                                          {(classModuleStore[String(selectedTeacherClass)] || []).map((moduleName) => (
                                            <li key={moduleName}>{moduleName}</li>
                                          ))}
                                        </ul>
                                      )}
                                    </>
                                  )}
                                  <div className="bursar-modal-actions">
                                    <button
                                      type="button"
                                      className="bursar-modal-cancel"
                                      onClick={() => setTeacherClassModal(null)}
                                    >
                                      Close
                                    </button>
                                  </div>
                                </>
                              )}
                            </section>
                          </div>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!usersLoading && displayedUsers.length > 0 && (
              <div className="users-pagination">
                <span>
                  Showing {usersStartIndex + 1}-{Math.min(usersStartIndex + usersPerPage, displayedUsers.length)} of {displayedUsers.length}
                </span>
                <div className="users-pagination-controls">
                  <button
                    type="button"
                    disabled={safeUsersPage === 1}
                    onClick={() => setUsersPage((page) => Math.max(1, page - 1))}
                  >
                    Previous
                  </button>
                  <strong>{safeUsersPage} / {usersTotalPages}</strong>
                  <button
                    type="button"
                    disabled={safeUsersPage === usersTotalPages}
                    onClick={() => setUsersPage((page) => Math.min(usersTotalPages, page + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {assignedParent && (
          <div
            className="bursar-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setAssignedParent(null);
            }}
          >
            <section
              className="bursar-class-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="assigned-student-title"
            >
              <div className="bursar-modal-header">
                <h2 id="assigned-student-title">
                  Assign student - {assignedParent.full_name || assignedParent.email || assignedParent.id}
                </h2>
                <button
                  type="button"
                  className="bursar-modal-close"
                  aria-label="Close class list"
                  onClick={() => setAssignedParent(null)}
                >
                  ×
                </button>
              </div>

              {classesLoading ? (
                <p className="bursar-empty">Loading classes...</p>
              ) : classes.length === 0 ? (
                <p className="bursar-empty">No classes found.</p>
              ) : (
                <div className="assigned-class-layout">
                  <label className="assigned-class-select">
                    Select class
                    <select
                      value={selectedClass?.id || ''}
                      onChange={(event) => {
                        const classRecord = classes.find(
                          (item) => String(item.id) === event.target.value,
                        );
                        if (classRecord) loadClassStudents(classRecord);
                      }}
                    >
                      <option value="">Select a class</option>
                      {classes.map((classRecord) => (
                        <option key={classRecord.id} value={classRecord.id}>
                          {classRecord.class_name || classRecord.name || classRecord.id}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="assigned-class-students">
                    {selectedClass ? (
                      <>
                        <h3>{selectedClass.class_name || selectedClass.name}</h3>
                        {classStudentsLoading ? (
                          <p className="bursar-empty">Loading students...</p>
                        ) : classStudents.length === 0 ? (
                          <p className="bursar-empty">No students in this class.</p>
                        ) : (
                          <div className="assigned-student-actions">
                            <label>
                              Select student
                              <select
                                value={selectedStudent || ''}
                                onChange={(event) => setSelectedStudent(event.target.value)}
                              >
                                <option value="">Select a student</option>
                                {classStudents.map((student) => {
                                  const studentId = student.sdms_code || student.id;
                                  return (
                                    <option key={studentId} value={studentId}>
                                      {student.full_name || student.full_names || studentId}
                                      {student.sdms_code ? ` - ${student.sdms_code}` : ''}
                                    </option>
                                  );
                                })}
                              </select>
                            </label>
                            <button
                              type="button"
                              className="approve-user"
                              onClick={assignStudentToParent}
                              disabled={assigningStudent || !selectedStudent}
                            >
                              {assigningStudent ? 'Assigning...' : 'Assign'}
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="bursar-empty">Select a class to view its students.</p>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {viewedParent && (
          <div
            className="bursar-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setViewedParent(null);
            }}
          >
            <section
              className="bursar-class-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="parent-students-title"
            >
              <div className="bursar-modal-header">
                <h2 id="parent-students-title">
                  Assigned students - {viewedParent.full_name || viewedParent.email || viewedParent.id}
                </h2>
                <button
                  type="button"
                  className="bursar-modal-close"
                  aria-label="Close student list"
                  onClick={() => setViewedParent(null)}
                >
                  ×
                </button>
              </div>

              {parentStudentsLoading ? (
                <p className="bursar-empty">Loading students...</p>
              ) : parentStudents.length === 0 ? (
                <p className="bursar-empty">No assigned students found.</p>
              ) : (
                <div className="bursar-table-wrap">
                  <table className="bursar-table">
                    <thead>
                      <tr>
                        <th>SDMS code</th>
                        <th>Full name</th>
                        <th>Class</th>
                        <th>Email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parentStudents.map((student, index) => (
                        <tr key={student.sdms_code || student.id || index}>
                          <td>{student.sdms_code || student.student_id || student.id || '-'}</td>
                          <td>{student.full_name || student.full_names || '-'}</td>
                          <td>{student.class_name || student.class_id || '-'}</td>
                          <td>{student.email || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </section>
    </main>
  );
}
