import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
        setStudents(Array.isArray(studentsData.students) ? studentsData.students : []);
        setClasses(Array.isArray(classesData.classes) ? classesData.classes : []);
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

  const selectedClass = classes.find((item) => item.id === classId);

  const openStudentDetails = async (student) => {
    setSelectedStudent(student);
    setFees(null);
    setPayments([]);
    setDetailsLoading(true);

    try {
      const studentClassId = student.class_id || classId;
      const [feesResponse, paymentsResponse] = await Promise.all([
        fetch(`http://localhost:5000/api/classes/${encodeURIComponent(studentClassId)}`),
        fetch(
          `http://localhost:5000/api/students/${encodeURIComponent(student.sdms_code || student.id)}/payments`,
        ),
      ]);
      const [feesData, paymentsData] = await Promise.all([
        feesResponse.json().catch(() => ({})),
        paymentsResponse.json().catch(() => ({})),
      ]);
      setFees(feesResponse.ok ? (feesData.class || feesData) : null);
      setPayments(paymentsResponse.ok && Array.isArray(paymentsData.payments)
        ? paymentsData.payments
        : []);
      if (!feesResponse.ok) setError(feesData.message || 'Failed to retrieve fees');
      if (!paymentsResponse.ok) setError(paymentsData.message || 'Failed to retrieve payments');
    } catch (loadError) {
      setError(loadError.message === 'Failed to fetch'
        ? 'Cannot reach the fees or payments API.'
        : loadError.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const openRecordPaymentModal = (student) => {
    setEditingPayment(null);
    setRecordPaymentStudent(student);
    setPaymentForm({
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
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSavingPayment(false);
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
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search student"
            aria-label="Search students"
          />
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
              {rows.map((student) => (
                <tr key={student.sdms_code || student.id}>
                  <td data-label="SDMS code"><strong>{student.sdms_code || student.id || '-'}</strong></td>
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="bursar-empty">Loading students...</p>}
          {!loading && rows.length === 0 && <p className="bursar-empty">No students found.</p>}
        </div>
      </section>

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
                <div className="bursar-stat-grid">
                  <article>
                    <span>Required fee</span>
                    <strong>
                      RWF {Number(fees?.school_fees || 0).toLocaleString('en-US')}
                    </strong>
                  </article>
                  <article>
                    <span>Paid amount</span>
                    <strong>
                      RWF {payments.reduce(
                        (total, payment) => total + Number(payment.paid_amount || 0),
                        0,
                      ).toLocaleString('en-US')}
                    </strong>
                  </article>
                  <article>
                    <span>Unpaid amount</span>
                    <strong>
                      RWF {Math.max(
                        Number(fees?.school_fees || 0) -
                        payments.reduce(
                          (total, payment) => total + Number(payment.paid_amount || 0),
                          0,
                        ),
                        0,
                      ).toLocaleString('en-US')}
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
                          <td>
                            <button
                              type="button"
                              className="table-action bursar-payment-action"
                              onClick={() => openUpdatePaymentModal(selectedStudent, payment)}
                            >
                              Update payment
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {payments.length === 0 && (
                    <p className="bursar-empty">No payments found for this student.</p>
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
