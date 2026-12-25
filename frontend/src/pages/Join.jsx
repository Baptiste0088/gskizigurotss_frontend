 import React, { useState } from "react";

export function Join() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1: Role & Basic Info
    role: "student",
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    phone: "",
    address: "",

    // Step 2: Role-Specific Details
    gradeLevel: "",
    previousSchool: "",
    subjectSpecialty: "",
    qualification: "",
    studentIdToLink: "",

    // Step 3: Emergency Contact & Credentials
    emergencyName: "",
    emergencyRelation: "",
    emergencyPhone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Validate fields per step before proceeding
  const validateStep = () => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
      if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
      if (!formData.dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
      if (!formData.gender) newErrors.gender = "Please select a gender";
    }

    if (step === 2) {
      if (formData.role === "student" && !formData.gradeLevel) {
        newErrors.gradeLevel = "Please select a grade/class level";
      }
      if (formData.role === "teacher" && !formData.subjectSpecialty.trim()) {
        newErrors.subjectSpecialty = "Subject specialty is required";
      }
      if (formData.role === "parent" && !formData.studentIdToLink.trim()) {
        newErrors.studentIdToLink = "Student ID is required to link your account";
      }
    }

    if (step === 3) {
      if (!formData.email.includes("@")) newErrors.email = "Valid email is required";
      if (formData.password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Send formData to your backend API (e.g., fetch / axios POST)
    console.log("Submitted Registration Data:", formData);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{ color: "#16a34a" }}>Registration Successful!</h2>
          <p>
            Thank you, <strong>{formData.firstName} {formData.lastName}</strong>. Your{" "}
            <strong>{formData.role}</strong> profile has been submitted for approval.
          </p>
          <button
            style={styles.primaryBtn}
            onClick={() => {
              setSubmitted(false);
              setStep(1);
            }}
          >
            Register Another User
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>Join Us</h1>
        <p style={{ color: "#64748b", marginBottom: "20px" }}>
          G S KIZIGURO TSS — Registration Portal
        </p>

        {/* Step Progress Indicator */}
        <div style={styles.stepper}>
          {["1. Personal Info", "2. Academic/Role", "3. Account", "4. Review"].map(
            (label, index) => {
              const stepNumber = index + 1;
              const isActive = step === stepNumber;
              const isCompleted = step > stepNumber;
              return (
                <div
                  key={label}
                  style={{
                    ...styles.stepItem,
                    backgroundColor: isActive
                      ? "#2563eb"
                      : isCompleted
                      ? "#16a34a"
                      : "#e2e8f0",
                    color: isActive || isCompleted ? "#fff" : "#475569",
                  }}
                >
                  {label}
                </div>
              );
            }
          )}
        </div>

        <form onSubmit={handleSubmit}>
          {/* LEVEL 1: ROLE & PERSONAL DETAILS */}
          {step === 1 && (
            <div>
              <h3>Level 1: Role & Personal Information</h3>

              <div style={styles.field}>
                <label>Registering As *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  style={styles.input}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher / Staff</option>
                  <option value="parent">Parent / Guardian</option>
                </select>
              </div>

              <div style={styles.row}>
                <div style={styles.field}>
                  <label>First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    style={styles.input}
                  />
                  {errors.firstName && <span style={styles.error}>{errors.firstName}</span>}
                </div>

                <div style={styles.field}>
                  <label>Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    style={styles.input}
                  />
                  {errors.lastName && <span style={styles.error}>{errors.lastName}</span>}
                </div>
              </div>

              <div style={styles.row}>
                <div style={styles.field}>
                  <label>Date of Birth *</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    style={styles.input}
                  />
                  {errors.dateOfBirth && (
                    <span style={styles.error}>{errors.dateOfBirth}</span>
                  )}
                </div>

                <div style={styles.field}>
                  <label>Gender *</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.gender && <span style={styles.error}>{errors.gender}</span>}
                </div>
              </div>

              <div style={styles.field}>
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label>Home Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
            </div>
          )}

          {/* LEVEL 2: ROLE-SPECIFIC DETAILS */}
          {step === 2 && (
            <div>
              <h3>Level 2: {formData.role.toUpperCase()} Details</h3>

              {formData.role === "student" && (
                <>
                  <div style={styles.field}>
                    <label>Grade / Level Applying For *</label>
                    <select
                      name="gradeLevel"
                      value={formData.gradeLevel}
                      onChange={handleChange}
                      style={styles.input}
                    >
                      <option value="">Select Grade / Level</option>
                      <option value="Primary 1-6">Primary School (P1 - P6)</option>
                      <option value="O-Level (S1-S3)">Secondary O-Level (S1 - S3)</option>
                      <option value="A-Level (S4-S6)">Secondary A-Level (S4 - S6)</option>
                    </select>
                    {errors.gradeLevel && (
                      <span style={styles.error}>{errors.gradeLevel}</span>
                    )}
                  </div>

                  <div style={styles.field}>
                    <label>Previous School Attended</label>
                    <input
                      type="text"
                      name="previousSchool"
                      value={formData.previousSchool}
                      onChange={handleChange}
                      style={styles.input}
                    />
                  </div>
                </>
              )}

              {formData.role === "teacher" && (
                <>
                  <div style={styles.field}>
                    <label>Primary Subject Specialty *</label>
                    <input
                      type="text"
                      name="subjectSpecialty"
                      placeholder="e.g., Mathematics, Physics, English"
                      value={formData.subjectSpecialty}
                      onChange={handleChange}
                      style={styles.input}
                    />
                    {errors.subjectSpecialty && (
                      <span style={styles.error}>{errors.subjectSpecialty}</span>
                    )}
                  </div>

                  <div style={styles.field}>
                    <label>Highest Qualification</label>
                    <select
                      name="qualification"
                      value={formData.qualification}
                      onChange={handleChange}
                      style={styles.input}
                    >
                      <option value="">Select Qualification</option>
                      <option value="Diploma">Diploma in Education</option>
                      <option value="Bachelors">Bachelor's Degree</option>
                      <option value="Masters">Master's Degree</option>
                      <option value="PhD">PhD</option>
                    </select>
                  </div>
                </>
              )}

              {formData.role === "parent" && (
                <div style={styles.field}>
                  <label>Student Registration ID to Link *</label>
                  <input
                    type="text"
                    name="studentIdToLink"
                    placeholder="e.g., STU-2026-0045"
                    value={formData.studentIdToLink}
                    onChange={handleChange}
                    style={styles.input}
                  />
                  {errors.studentIdToLink && (
                    <span style={styles.error}>{errors.studentIdToLink}</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* LEVEL 3: EMERGENCY CONTACT & ACCOUNT CREDENTIALS */}
          {step === 3 && (
            <div>
              <h3>Level 3: Emergency Contact & Login Setup</h3>

              <div style={styles.row}>
                <div style={styles.field}>
                  <label>Emergency Contact Name</label>
                  <input
                    type="text"
                    name="emergencyName"
                    value={formData.emergencyName}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>Emergency Phone</label>
                  <input
                    type="tel"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>
              </div>

              <hr style={{ margin: "16px 0", borderColor: "#e2e8f0" }} />

              <div style={styles.field}>
                <label>Email Address (Login Username) *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  style={styles.input}
                />
                {errors.email && <span style={styles.error}>{errors.email}</span>}
              </div>

              <div style={styles.row}>
                <div style={styles.field}>
                  <label>Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    style={styles.input}
                  />
                  {errors.password && <span style={styles.error}>{errors.password}</span>}
                </div>

                <div style={styles.field}>
                  <label>Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    style={styles.input}
                  />
                  {errors.confirmPassword && (
                    <span style={styles.error}>{errors.confirmPassword}</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* LEVEL 4: REVIEW & CONFIRM */}
          {step === 4 && (
            <div>
              <h3>Level 4: Review Your Details</h3>
              <div style={styles.reviewBox}>
                <p><strong>Role:</strong> {formData.role.toUpperCase()}</p>
                <p><strong>Full Name:</strong> {formData.firstName} {formData.lastName}</p>
                <p><strong>Date of Birth:</strong> {formData.dateOfBirth}</p>
                <p><strong>Gender:</strong> {formData.gender}</p>
                <p><strong>Phone:</strong> {formData.phone || "N/A"}</p>
                <p><strong>Email:</strong> {formData.email}</p>

                {formData.role === "student" && (
                  <p><strong>Grade Level:</strong> {formData.gradeLevel}</p>
                )}
                {formData.role === "teacher" && (
                  <p><strong>Subject:</strong> {formData.subjectSpecialty}</p>
                )}
                {formData.role === "parent" && (
                  <p><strong>Linked Student ID:</strong> {formData.studentIdToLink}</p>
                )}
              </div>
            </div>
          )}

          {/* NAVIGATION BUTTONS */}
          <div style={styles.buttonGroup}>
            {step > 1 && (
              <button type="button" onClick={prevStep} style={styles.secondaryBtn}>
                Previous
              </button>
            )}

            {step < 4 ? (
              <button type="button" onClick={nextStep} style={styles.primaryBtn}>
                Next Level
              </button>
            ) : (
              <button type="submit" style={styles.submitBtn}>
                Complete Registration
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// Clean inline styles (replace with Tailwind CSS or a .css file if preferred)
const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    padding: "40px 16px",
    backgroundColor: "#f8fafc",
    minHeight: "100vh",
    fontFamily: "system-ui, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "600px",
    backgroundColor: "#ffffff",
    padding: "32px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
  },
  stepper: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "8px",
    marginBottom: "24px",
  },
  stepItem: {
    padding: "8px 4px",
    textAlign: "center",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    marginBottom: "14px",
  },
  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
    marginTop: "4px",
  },
  error: {
    color: "#dc2626",
    fontSize: "12px",
    marginTop: "4px",
  },
  reviewBox: {
    backgroundColor: "#f1f5f9",
    padding: "16px",
    borderRadius: "8px",
    lineHeight: "1.6",
  },
  buttonGroup: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "24px",
  },
  primaryBtn: {
    padding: "10px 20px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    marginLeft: "auto",
  },
  secondaryBtn: {
    padding: "10px 20px",
    backgroundColor: "#e2e8f0",
    color: "#1e293b",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },
  submitBtn: {
    padding: "10px 20px",
    backgroundColor: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    marginLeft: "auto",
  },
};