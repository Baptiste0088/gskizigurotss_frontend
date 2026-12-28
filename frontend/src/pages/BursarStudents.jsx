import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import './BursarDashboard.css';

const STUDENTS_API_URL = 'http://localhost:5000/api/students';
const CLASSES_API_URL = 'http://localhost:5000/api/classes';

export function BursarStudents() {
  const [searchParams] = useSearchParams();
  const classId = searchParams.get('class_id')?.trim() || '';
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [fees, setFees] = useState(null);
  const [payments, setPayments] = useState([]);
  const [selectedPaymentTerm, setSelectedPaymentTerm] = useState('Term 1');
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [recordPaymentStudent, setRecordPaymentStudent] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    paid_amount: '',
    term: 'Term 1',
    year: '2026-2027',
    ream_paper_status: '',
    school_badge_status: '',
    student_card_status: '',
    discipline_card_status: '',
    toilet_paper_status: '',
    plate_with_fork_status: '',
  });
  const [savingPayment, setSavingPayment] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [deletingPaymentId, setDeletingPaymentId] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudentId, setDeletingStudentId] = useState(null);
  const [studentForm, setStudentForm] = useState({
    sdms_code: '',
    full_name: '',
    email: '',
    class_id: classId,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    const controller = new AbortController();
    const loadStudents = async () => {
      setLoading(true);
      setError('');
      try {
        const studentsUrl = classId
          ? `http://localhost:5000/api/classes/${encodeURIComponent(classId)}/students`
          : STUDENTS_API_URL;
        const [studentsResponse, classesResponse] = await Promise.all([
          fetch(studentsUrl, { signal: controller.signal }),
          fetch(CLASSES_API_URL, { signal: controller.signal }),
        ]);
        const studentsData = await studentsResponse.json().catch(() => ({}));
        const classesData = await classesResponse.json().catch(() => ({}));
        if (!studentsResponse.ok) {
          throw new Error(studentsData.message || 'Failed to retrieve students');
        }
        const loadedStudents = Array.isArray(studentsData.students) ? studentsData.students : [];
        const loadedClasses = Array.isArray(classesData.classes) ? classesData.classes : [];
        setStudents(loadedStudents);
        setClasses(loadedClasses);

      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadStudents();
    return () => controller.abort();
  }, [classId]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      `${student.sdms_code || ''} ${student.full_name || ''} ${student.email || ''} ${student.class_name || ''}`
        .toLowerCase()
        .includes(query),
    );
  }, [search, students]);

  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * rowsPerPage;
  const visibleRows = rows.slice(startIndex, startIndex + rowsPerPage);

  const selectedClass = classes.find((item) => item.id === classId);

  const openStudentDetails = async (student) => {
    setSelectedStudent(student);
    setSelectedPaymentTerm('Term 1');
    setFees(null);
    setPayments([]);
    setDetailsLoading(true);

    try {
      const studentClassId = student.class_id || classId;
      const [feesResponse, paymentsResponse] = await Promise.all([
        fetch(`http://localhost:5000/api/fees/${encodeURIComponent(studentClassId)}`),
        fetch(
          `http://localhost:5000/api/students/${encodeURIComponent(student.sdms_code || student.id)}/payments`,
        ),
      ]);
      const [feesData, paymentsData] = await Promise.all([
        feesResponse.json().catch(() => ({})),
        paymentsResponse.json().catch(() => ({})),
      ]);
      let responseClass = null;
      if (feesResponse.ok) {
        responseClass = {
          school_fees: Number(
            feesData.fee?.school_fees ??
            feesData.school_fees ??
            feesData.required_fee ??
            0,
          ),
        };
      }
      const matchingClass = classes.find((item) =>
        String(item.id) === String(studentClassId),
      );
      let resolvedFee = responseClass?.school_fees;
      if (!resolvedFee && matchingClass?.school_fees !== undefined) {
        resolvedFee = Number(matchingClass.school_fees);
      }
      if (!resolvedFee) {
        const classesResponse = await fetch('http://localhost:5000/api/classes');
        const classesData = await classesResponse.json().catch(() => ({}));
        if (classesResponse.ok) {
          const fallbackClass = (Array.isArray(classesData.classes) ? classesData.classes : [])
            .find((classRecord) =>
              String(classRecord.id) === String(studentClassId) ||
              String(classRecord.class_name).trim().toLowerCase() ===
                String(student.class_name || '').trim().toLowerCase(),
            );
          resolvedFee = Number(fallbackClass?.school_fees || 0);
        }
      }
      setFees(resolvedFee ? { school_fees: resolvedFee } : null);
      const loadedPayments = paymentsResponse.ok && Array.isArray(paymentsData.payments)
        ? paymentsData.payments
        : [];
      setPayments(loadedPayments);
      if (!resolvedFee && !feesResponse.ok) setError(feesData.message || 'Failed to retrieve fees');
      if (!paymentsResponse.ok) setError(paymentsData.message || 'Failed to retrieve payments');
    } catch (loadError) {
      setError(loadError.message === 'Failed to fetch'
        ? 'Cannot reach the fees or payments API.'
        : loadError.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const openRecordPaymentModal = (student, term = 'Term 1') => {
    setEditingPayment(null);
    setRecordPaymentStudent(student);
    setPaymentForm({
      paid_amount: '',
      term,
      year: '2026-2027',
      ream_paper_status: '',
      school_badge_status: '',
      student_card_status: '',
      discipline_card_status: '',
      toilet_paper_status: '',
      plate_with_fork_status: '',
    });
  };

  const updatePaymentForm = (event) => {
    const { name, value } = event.target;
    setPaymentForm((current) => ({ ...current, [name]: value }));
  };

  const openUpdatePaymentModal = (student, payment) => {
    setSelectedStudent(null);
    setEditingPayment(payment);
    setRecordPaymentStudent(student);
    setPaymentForm({
      paid_amount: String(payment.paid_amount || ''),
      term: payment.term || 'Term 1',
      year: payment.academic_year || payment.year || '2026-2027',
      ream_paper_status: payment.ream_paper_status || payment.payment_details?.ream_paper_status || '',
      school_badge_status: payment.school_badge_status || payment.payment_details?.school_badge_status || '',
      student_card_status: payment.student_card_status || payment.payment_details?.student_card_status || '',
      discipline_card_status: payment.discipline_card_status || payment.payment_details?.discipline_card_status || '',
      toilet_paper_status: payment.toilet_paper_status || payment.payment_details?.toilet_paper_status || '',
      plate_with_fork_status: payment.plate_with_fork_status || payment.payment_details?.plate_with_fork_status || '',
    });
  };

  const updateStudentForm = (event) => {
    const { name, value } = event.target;
    setStudentForm((current) => ({ ...current, [name]: value }));
  };

  const openAddStudentModal = () => {
    setEditingStudent(null);
    setStudentForm({
      sdms_code: '',
      full_name: '',
      email: '',
      class_id: classId,
    });
    setShowAddStudent(true);
  };

  const openUpdateStudentModal = (student) => {
    setEditingStudent(student);
    setStudentForm({
      sdms_code: student.sdms_code || student.id || '',
      full_name: student.full_name || student.full_names || '',
      email: student.email || '',
      class_id: student.class_id || classId || '',
    });
    setShowAddStudent(true);
  };

  const addStudent = async (event) => {
    event.preventDefault();
    setSavingStudent(true);
    setError('');
    try {
      const originalStudentId = editingStudent?.sdms_code || editingStudent?.id;
      const studentId = originalStudentId || studentForm.sdms_code.trim();
      const response = await fetch(
        editingStudent
          ? `http://localhost:5000/api/students/${encodeURIComponent(studentId)}`
          : STUDENTS_API_URL,
        {
        method: editingStudent ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sdms_code: studentForm.sdms_code.trim(),
          full_names: studentForm.full_name.trim(),
          email: studentForm.email.trim(),
          class_id: studentForm.class_id,
        }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || (editingStudent ? 'Failed to update student' : 'Failed to create student'));
      }

      if (editingStudent) {
        const updatedStudent = data.student || data;
        setStudents((current) => current.map((student) =>
          (student.sdms_code || student.id) === studentId
            ? { ...student, ...updatedStudent }
            : student,
        ));
      } else {
        const createdStudent = data.student || data;
        setStudents((current) => [createdStudent, ...current]);
      }
      setCurrentPage(1);
      setStudentForm({
        sdms_code: '',
        full_name: '',
        email: '',
        class_id: classId,
      });
      setEditingStudent(null);
      setShowAddStudent(false);
      await Swal.fire({
        icon: 'success',
        title: editingStudent ? 'Student updated successfully' : 'Student created successfully',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (saveError) {
      setError(saveError.message);
      await Swal.fire({
        icon: 'error',
        title: editingStudent ? 'Student update failed' : 'Student creation failed',
        text: saveError.message,
      });
    } finally {
      setSavingStudent(false);
    }
  };

  const recordPayment = async (event) => {
    event.preventDefault();
    if (!recordPaymentStudent) return;

    setSavingPayment(true);
    setError('');
    try {
      const studentId = recordPaymentStudent.sdms_code || recordPaymentStudent.id;
      const response = await fetch(
        editingPayment?.id
          ? `http://localhost:5000/api/payments/${encodeURIComponent(editingPayment.id)}`
          : `http://localhost:5000/api/students/${encodeURIComponent(studentId)}/payments`,
        {
          method: editingPayment?.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            student_id: studentId,
            paid_amount: Number(paymentForm.paid_amount),
            term: paymentForm.term,
            year: paymentForm.year,
            ream_paper_status: paymentForm.ream_paper_status,
            school_badge_status: paymentForm.school_badge_status,
            student_card_status: paymentForm.student_card_status,
            discipline_card_status: paymentForm.discipline_card_status,
            toilet_paper_status: paymentForm.toilet_paper_status,
            plate_with_fork_status: paymentForm.plate_with_fork_status,
          }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Failed to record payment');
      setRecordPaymentStudent(null);
      setEditingPayment(null);
      await openStudentDetails(recordPaymentStudent);
      await Swal.fire({
        icon: 'success',
        title: editingPayment ? 'Payment updated successfully' : 'Payment recorded successfully',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (saveError) {
      setError(saveError.message);
      await Swal.fire({
        icon: 'error',
        title: editingPayment ? 'Payment update failed' : 'Payment recording failed',
        text: saveError.message,
      });
    } finally {
      setSavingPayment(false);
    }
  };

  const deletePayment = async (payment) => {
    if (!selectedStudent || !payment?.id) return;
    const confirmation = await Swal.fire({
      icon: 'warning',
      title: 'Delete payment?',
      text: `Payment record ${payment.id} will be permanently deleted.`,
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#9d2d25',
      cancelButtonText: 'Cancel',
    });
    if (!confirmation.isConfirmed) return;

    setDeletingPaymentId(payment.id);
    setError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/payments/${encodeURIComponent(payment.id)}`,
        { method: 'DELETE' },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Failed to delete payment');
      await openStudentDetails(selectedStudent);
      await Swal.fire({
        icon: 'success',
        title: 'Payment deleted successfully',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (deleteError) {
      setError(deleteError.message);
      await Swal.fire({
        icon: 'error',
        title: 'Payment deletion failed',
        text: deleteError.message,
      });
    } finally {
      setDeletingPaymentId(null);
    }
  };

  const deleteStudent = async (student) => {
    const studentId = student.sdms_code || student.id;
    if (!studentId) return;
    const confirmation = await Swal.fire({
      icon: 'warning',
      title: 'Delete student?',
      text: `${student.full_name || studentId} will be permanently deleted.`,
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#9d2d25',
      cancelButtonText: 'Cancel',
    });
    if (!confirmation.isConfirmed) return;

    setDeletingStudentId(studentId);
    setError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/students/${encodeURIComponent(studentId)}`,
        { method: 'DELETE' },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Failed to delete student');
      setStudents((current) => current.filter((item) =>
        (item.sdms_code || item.id) !== studentId,
      ));
      setSelectedStudent((current) =>
        current && (current.sdms_code || current.id) === studentId ? null : current,
      );
      await Swal.fire({
        icon: 'success',
        title: 'Student deleted successfully',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (deleteError) {
      setError(deleteError.message);
      await Swal.fire({
        icon: 'error',
        title: 'Student deletion failed',
        text: deleteError.message,
      });
    } finally {
      setDeletingStudentId(null);
    }
  };

  return (
    <section className="bursar-content">
      <header className="bursar-page-header">
        <div>
          <p className="bursar-kicker">Student accounts</p>
          <h1>{selectedClass?.class_name ? `${selectedClass.class_name} students` : 'Manage students'}</h1>
          <p>View and search student records.</p>
        </div>
      </header>

      {error && <div className="bursar-notice" role="alert">{error}</div>}

      <section className="bursar-panel">
        <div className="bursar-panel-toolbar">
          <h2>Student directory</h2>
          <div className="bursar-panel-toolbar-actions">
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search student"
              aria-label="Search students"
            />
            <button type="button" className="bursar-primary" onClick={openAddStudentModal}>
              Add student
            </button>
          </div>
        </div>
        <div className="bursar-table-wrap">
          <table className="bursar-table">
            <thead>
              <tr>
                <th>SDMS code</th>
                <th>Full name</th>
                <th>Email</th>
                <th>Class</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((student) => (
                (() => {
                  const studentId = student.sdms_code || student.id;
                  return (
                    <tr key={studentId}>
                      <td data-label="SDMS code"><strong>{studentId || '-'}</strong></td>
                      <td data-label="Full name">{student.full_name || '-'}</td>
                      <td data-label="Email">{student.email || '-'}</td>
                      <td data-label="Class">{student.class_name || student.class_id || '-'}</td>
                  <td data-label="Action">
                    <div className="bursar-table-actions">
                      <button
                        type="button"
                        className="table-action"
                        onClick={() => openStudentDetails(student)}
                      >
                        View fees
                      </button>
                      <button
                        type="button"
                        className="table-action bursar-payment-action"
                        onClick={() => openStudentDetails(student)}
                      >
                        View payments
                      </button>
                      <button
                        type="button"
                        className="table-action bursar-primary"
                        onClick={() => openRecordPaymentModal(student)}
                      >
                        Record payment
                      </button>
                      <button
                        type="button"
                        className="table-action bursar-update-action"
                        onClick={() => openUpdateStudentModal(student)}
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        className="table-action bursar-delete-action"
                        disabled={deletingStudentId === studentId}
                        onClick={() => deleteStudent(student)}
                      >
                        {deletingStudentId === studentId ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
                  );
                })()
              ))}
            </tbody>
          </table>
          {loading && <p className="bursar-empty">Loading students...</p>}
          {!loading && rows.length === 0 && <p className="bursar-empty">No students found.</p>}
        </div>
        {!loading && rows.length > 0 && (
          <div className="bursar-pagination">
            <span>
              Showing {startIndex + 1}-{Math.min(startIndex + rowsPerPage, rows.length)} of {rows.length}
            </span>
            <div className="bursar-pagination-controls">
              <button
                type="button"
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </button>
              <strong>{safeCurrentPage} / {totalPages}</strong>
              <button
                type="button"
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {showAddStudent && (
        <div
          className="bursar-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowAddStudent(false);
              setEditingStudent(null);
            }
          }}
        >
          <section
            className="bursar-class-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-student-title"
          >
            <div className="bursar-modal-header">
              <h2 id="add-student-title">{editingStudent ? 'Update student' : 'Add student'}</h2>
              <button
                type="button"
                className="bursar-modal-close"
                aria-label="Close add student form"
                onClick={() => {
                  setShowAddStudent(false);
                  setEditingStudent(null);
                }}
              >
                ×
              </button>
            </div>
            <form className="bursar-class-form" onSubmit={addStudent}>
              <label>
                SDMS code
                <input
                  required
                  name="sdms_code"
                  value={studentForm.sdms_code}
                  onChange={updateStudentForm}
                />
              </label>
              <label>
                Full name
                <input
                  required
                  name="full_name"
                  value={studentForm.full_name}
                  onChange={updateStudentForm}
                />
              </label>
              <label>
                Email
                <input
                  required
                  type="email"
                  name="email"
                  value={studentForm.email}
                  onChange={updateStudentForm}
                />
              </label>
              <label>
                Class
                <select
                  required
                  name="class_id"
                  value={studentForm.class_id}
                  onChange={updateStudentForm}
                >
                  <option value="">Select class</option>
                  {classes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.class_name || item.name || item.id}
                    </option>
                  ))}
                </select>
              </label>
              <div className="bursar-modal-actions bursar-payment-full">
                <button type="button" className="bursar-modal-cancel" onClick={() => {
                  setShowAddStudent(false);
                  setEditingStudent(null);
                }}>
                  Cancel
                </button>
                <button type="submit" className="bursar-primary" disabled={savingStudent}>
                  {savingStudent ? 'Saving...' : editingStudent ? 'Update student' : 'Add student'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {recordPaymentStudent && (
        <div
          className="bursar-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRecordPaymentStudent(null);
              setEditingPayment(null);
            }
          }}
        >
          <section
            className="bursar-class-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-payment-title"
          >
            <div className="bursar-modal-header">
              <h2 id="record-payment-title">
                {editingPayment ? 'Update payment' : 'Record payment'}
              </h2>
              <button
                type="button"
                className="bursar-modal-close"
                aria-label="Close payment form"
                onClick={() => {
                  setRecordPaymentStudent(null);
                  setEditingPayment(null);
                }}
              >
                ×
              </button>
            </div>
            <form className="bursar-class-form" onSubmit={recordPayment}>
              <label className="bursar-payment-full">
                Student
                <input
                  readOnly
                  value={`${recordPaymentStudent.sdms_code || recordPaymentStudent.id} - ${recordPaymentStudent.full_name || ''}`}
                />
              </label>
              <label>
                Paid amount (RWF)
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  name="paid_amount"
                  value={paymentForm.paid_amount}
                  onChange={updatePaymentForm}
                />
              </label>
              <label>
                Term
                <select name="term" value={paymentForm.term} onChange={updatePaymentForm}>
                  <option value="Term 1">Term 1</option>
                  <option value="Term 2">Term 2</option>
                  <option value="Term 3">Term 3</option>
                </select>
              </label>
              <label>
                Academic year
                <select name="year" value={paymentForm.year} onChange={updatePaymentForm} required>
                  <option value="2026-2027">2026-2027</option>
                </select>
              </label>
              <label>
                REAM/Paper
                <select name="ream_paper_status" value={paymentForm.ream_paper_status} onChange={updatePaymentForm}>
                  <option value="">Select status</option>
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Not submitted">Not submitted</option>
                </select>
              </label>
              {[
                ['school_badge_status', 'School Badge'],
                ['student_card_status', 'Student Card'],
                ['discipline_card_status', 'Discipline Card'],
                ['toilet_paper_status', 'Toilet Paper'],
                ['plate_with_fork_status', 'Plate with Fork'],
              ].map(([name, label]) => (
                <label key={name}>
                  {label}
                  <select name={name} value={paymentForm[name]} onChange={updatePaymentForm}>
                    <option value="">Select status</option>
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Not submitted">Not submitted</option>
                  </select>
                </label>
              ))}
              <div className="bursar-modal-actions bursar-payment-full">
                <button type="button" className="bursar-modal-cancel" onClick={() => {
                  setRecordPaymentStudent(null);
                  setEditingPayment(null);
                }}>
                  Cancel
                </button>
                <button type="submit" className="bursar-primary" disabled={savingPayment}>
                  {savingPayment ? 'Saving...' : editingPayment ? 'Update payment' : 'Record payment'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedStudent && (
        <div
          className="bursar-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedStudent(null);
          }}
        >
          <section
            className="bursar-class-modal bursar-payment-history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-fees-payments-title"
          >
            <div className="bursar-modal-header">
              <h2 id="student-fees-payments-title">
                Fees and payments - {selectedStudent.full_name || selectedStudent.sdms_code}
              </h2>
              <button
                type="button"
                className="bursar-modal-close"
                aria-label="Close student fees and payments"
                onClick={() => setSelectedStudent(null)}
              >
                ×
              </button>
            </div>

            {detailsLoading ? (
              <p className="bursar-empty">Loading fees and payments...</p>
            ) : (
              <>
                <div className="payment-term-tabs" aria-label="Select payment term">
                  {['Term 1', 'Term 2', 'Term 3'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      className={selectedPaymentTerm === term ? 'active' : ''}
                      onClick={() => setSelectedPaymentTerm(term)}
                    >
                      {term}
                    </button>
                  ))}
                </div>
                <div className="bursar-stat-grid">
                  <article className="fee-summary-required">
                    <span>Required fee</span>
                    <strong>
                      RWF {(() => {
                        const annualFee = Number(fees?.school_fees || 0);
                        const termIndex = ['Term 1', 'Term 2', 'Term 3'].indexOf(selectedPaymentTerm);
                        const baseFee = Math.floor(annualFee / 3);
                        const remainder = annualFee - (baseFee * 3);
                        return (baseFee + (termIndex === 2 ? remainder : 0)).toLocaleString('en-US');
                      })()}
                    </strong>
                  </article>
                  <article className="fee-summary-paid">
                    <span>Paid amount</span>
                    <strong>
                      RWF {payments.reduce(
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
                        const annualFee = Number(fees?.school_fees || 0);
                        const termIndex = ['Term 1', 'Term 2', 'Term 3'].indexOf(selectedPaymentTerm);
                        const baseFee = Math.floor(annualFee / 3);
                        const remainder = annualFee - (baseFee * 3);
                        const requiredFee = baseFee + (termIndex === 2 ? remainder : 0);
                        const paidFee = payments.reduce(
                          (total, payment) =>
                            String(payment.term || '').trim().toLowerCase() === selectedPaymentTerm.toLowerCase()
                              ? total + Number(payment.paid_amount || 0)
                              : total,
                          0,
                        );
                        return Math.max(requiredFee - paidFee, 0).toLocaleString('en-US');
                      })()}
                    </strong>
                  </article>
                </div>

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
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments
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
                          <td>
                            <div className="bursar-table-actions">
                              <button
                                type="button"
                                className="table-action bursar-update-action"
                                onClick={() => openUpdatePaymentModal(selectedStudent, payment)}
                              >
                                Update
                              </button>
                              <button
                                type="button"
                                className="table-action bursar-delete-action"
                                disabled={deletingPaymentId === payment.id}
                                onClick={() => deletePayment(payment)}
                              >
                                {deletingPaymentId === payment.id ? 'Deleting...' : 'Delete'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {payments.filter((payment) => String(payment.term || '').trim().toLowerCase() === selectedPaymentTerm.toLowerCase()).length === 0 && (
                    <p className="bursar-empty">No {selectedPaymentTerm} payments found for this student.</p>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
