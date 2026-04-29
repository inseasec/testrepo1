import React, { useEffect, useRef, useState } from "react";
// import Navbar from "../Components/Navbar";
// import banner from "../assets/banner.jpeg";
import api from "../api";
import axios from "axios";
import { showErrorToast, showSuccessToast } from "../utils/toastUtils";
const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};
const Career = () => {
  const fileRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const timerRef = useRef(null);

  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const finalBlobRef = useRef(null);

  const webcamVideoRef = useRef(null);
  const webcamVideoStreamRef = useRef(null);
  const webcamAudioStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const offscreenVideosRef = useRef([]);
  const drawIntervalRef = useRef(null);
  const webcamEnabledRef = useRef(false);

  const [rolesList, setRolesList] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");

  const [roleType, setRoleType] = useState("");

  // Filter roles based on roleType from rolesList
  const techRoles = rolesList.filter(role => role.roleType === "TECH");
  const nonTechRoles = rolesList.filter(role => role.roleType === "NON_TECH");

  const [formData, setFormData] = useState({
    fullName: "", email: "", phone: "", maritalStatus: "", state: "", city: "", dob: "", gender: "",
    qualification: "", currentSalary: "", expectedSalary: "", experienceLevel: "", roleType: "", role: "",
    subjects: "", resume: null, introVideo: null, videoUrl: "", applicationDate: getTodayDate()
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [openVideoModal, setOpenVideoModal] = useState(false);
  const [recording, setRecording] = useState(false);
  const [videoURL, setVideoURL] = useState(null);
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [showVideoInForm, setShowVideoInForm] = useState(false);
  const [step, setStep] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const [statesCities, setStatesCities] = useState([]);
  const [cityQuery, setCityQuery] = useState("");
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [applyOption, setApplyOption] = useState("");
  const [salaryMode, setSalaryMode] = useState({
    current: "",
    expected: ""
  });

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      roleType: roleType,
      role: selectedRole
    }));
  }, [roleType, selectedRole]);

  const handleChange = (e) => {
    const { name, type, value, files } = e.target;

    if (type === "file") {
      const file = files?.[0];
      setFormData(prev => ({ ...prev, [name]: file }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const statesRes = await axios.post(
          "https://countriesnow.space/api/v0.1/countries/states",
          { country: "India" }
        );
        const statesData = statesRes.data.data.states || [];
        const statesWithCities = await Promise.all(
          statesData.map(async s => {
            const cityRes = await axios.post(
              "https://countriesnow.space/api/v0.1/countries/state/cities",
              { country: "India", state: s.name }
            );
            return { state: s.name, cities: cityRes.data.data || [] };
          })
        );
        setStatesCities(statesWithCities);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCities();
  }, []);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await api.get("/applyfor/getAllJobs");
        const roles = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.data) ? res.data.data : [];
        setRolesList(roles);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRoles();
  }, []);

  const selectedRoleDesc = rolesList.find(r => r.applyingFor === selectedRole)?.description || "";

  const validateStep = (targetStep) => {
    const newErrors = {};

    if (targetStep === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = "Valid Name is required";

      if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
      }

      if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
      if (!formData.city.trim()) newErrors.city = "City is required";
      if (!formData.dob) newErrors.dob = "DOB is required";
      if (!formData.gender) newErrors.gender = "Gender is required";
      if (!formData.maritalStatus) newErrors.maritalStatus = "Select marital status";
      if (!formData.state.trim()) newErrors.state = "State is required";
    }

    if (targetStep === 2) {
      if (!formData.qualification.trim()) newErrors.qualification = "Qualification is required";
      if (!formData.experienceLevel) newErrors.experienceLevel = "Select experience";

      if (!roleType) newErrors.roleType = "Please select a role type";
      if ((techRoles.length > 0 || nonTechRoles.length > 0) && !selectedRole) newErrors.role = "Please select a role";

      if (roleType === "NON_TECH") {
        if (!formData.subjects.trim()) newErrors.subjects = "Subjects are required";
      }
    }

    if (targetStep === 3) {
      if (!formData.currentSalary.trim()) newErrors.currentSalary = "Current Salary is required";
      if (!formData.expectedSalary.trim()) newErrors.expectedSalary = "Expected Salary is required";
      if (roleType === "TECH") {
        if (!formData.resume) newErrors.resume = "Resume upload required";
      }
      if (!formData.introVideo) newErrors.introVideo = "Intro video is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateAll = () => validateStep(1) && validateStep(2) && validateStep(3);

  const resetForm = () => {
    setFormData({
      fullName: "", email: "", phone: "", city: "", dob: "", gender: "", state: "", maritalStatus: "",
      qualification: "", currentSalary: "", expectedSalary: "", experienceLevel: "", roleType: "", role: "",
      subjects: "", resume: null, videoUrl: "", introVideo: null, applicationDate: getTodayDate()
    });
    setErrors({});
    setShowVideoInForm(false);
    setCityQuery(""); setFilteredCities([]); setShowCityDropdown(false);
    if (fileRef.current) fileRef.current.value = "";
    if (videoURL) URL.revokeObjectURL(videoURL);
    setVideoURL(null);
    finalBlobRef.current = null;
    setRoleType("");
    setSelectedRole("")
    setStep(1);
  };

  const handleSalaryChange = (e) => {
    const { name, value } = e.target;
    const cleanValue = value.replace(/[^0-9.]/g, "");

    setFormData(prev => ({
      ...prev,
      [name]: cleanValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;

    setLoading(true);
    try {
      const selectedRoleObj = rolesList.find(r => r.applyingFor === selectedRole);

      const currentSalaryFinal =
        salaryMode.current === "Monthly"
          ? monthlyToLPA(formData.currentSalary)
          : `${formData.currentSalary} LPA`;

      const expectedSalaryFinal =
        salaryMode.expected === "Monthly"
          ? monthlyToLPA(formData.expectedSalary)
          : `${formData.expectedSalary} LPA`;

      const payload = {
        fullName: formData.fullName,
        email: formData.email || null,
        phone: formData.phone,
        maritalStatus: formData.maritalStatus,
        state: formData.state,
        city: formData.city,
        dob: formData.dob,
        gender: formData.gender,
        qualification: formData.qualification,
        currentSalary: currentSalaryFinal,
        expectedSalary: expectedSalaryFinal,
        experienceLevel: formData.experienceLevel,
        subjects: formData.subjects || null,
        videoUrl: formData.videoUrl || undefined,
        applyFor: selectedRoleObj?.id || null,
        roleType: formData.roleType || null,
        role: formData.role || null,
        applicationDate: formData.applicationDate
      };

      const fd = new FormData();
      fd.append(
        "data",
        new Blob([JSON.stringify(payload)], { type: "application/json" })
      );

      if (formData.resume instanceof File) {
        fd.append("resume", formData.resume);
      }

      if (formData.introVideo instanceof Blob) {
        fd.append("video", formData.introVideo, "intro-video.webm");
      }

      const res = await api.post("/careers/apply", fd, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        }
      });

      showSuccessToast(res?.data?.message || "Application submitted successfully!");
      resetForm();

    } catch (err) {
      showErrorToast("Failed to submit application: " + (err?.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const monthlyToLPA = (monthly) => {
    if (!monthly) return "";
    const annual = Number(monthly) * 12;
    const lpa = annual / 100000;
    return `${lpa.toFixed(1)} LPA`;
  };

  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const startTimer = () => { setSeconds(0); timerRef.current = setInterval(() => setSeconds(prev => prev + 1), 1000); };
  const stopTimer = () => { clearInterval(timerRef.current); timerRef.current = null; };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const openRecordModal = () => { setOpenVideoModal(true); setShowVideoInForm(false); };
  const handleRemoveVideo = () => { videoURL && URL.revokeObjectURL(videoURL); setVideoURL(null); finalBlobRef.current = null; setShowVideoInForm(false); setFormData(prev => ({ ...prev, introVideo: null })); };
  const handleRerecord = () => { handleRemoveVideo(); setOpenVideoModal(true); };

  const startCapture = async () => {
    if (!webcamEnabledRef.current) return showErrorToast("Please enable camera first!");
    try {
      const webcamAudio = await navigator.mediaDevices.getUserMedia({ audio: true });
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      webcamAudioStreamRef.current = webcamAudio;
      screenStreamRef.current = screenStream;

      const screenVideo = document.createElement("video");
      screenVideo.srcObject = screenStream;
      screenVideo.muted = true; screenVideo.playsInline = true;
      screenVideo.style.position = "absolute"; screenVideo.style.left = "-9999px";
      document.body.appendChild(screenVideo);
      await screenVideo.play();
      offscreenVideosRef.current.push(screenVideo);

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const drawFrame = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(screenVideo, 0, 0, canvas.width, canvas.height);
        const webcamVideo = webcamVideoRef.current;
        if (webcamEnabledRef.current && webcamVideo?.readyState >= 2) {
          ctx.drawImage(webcamVideo, canvas.width - 230, canvas.height - 180, 220, 160);
          ctx.strokeStyle = "white"; ctx.lineWidth = 4;
          ctx.strokeRect(canvas.width - 230, canvas.height - 180, 220, 160);
        }
      };
      drawFrame();
      drawIntervalRef.current = setInterval(drawFrame, 33);

      const canvasStream = canvas.captureStream(30);
      const audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      audioCtx.createMediaStreamSource(webcamAudio).connect(dest);
      dest.stream.getAudioTracks().forEach(track => canvasStream.addTrack(track));

      videoRef.current.srcObject = canvasStream;
      const recorder = new MediaRecorder(canvasStream, { mimeType: "video/webm" });
      recordedChunksRef.current = [];
      recorder.ondataavailable = e => e.data.size > 0 && recordedChunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        finalBlobRef.current = blob;
        if (videoURL) URL.revokeObjectURL(videoURL);
        const url = URL.createObjectURL(blob);
        setVideoURL(url);
        setFormData(prev => ({ ...prev, introVideo: blob }));
        setShowVideoInForm(false);
      };
      recorder.start(); mediaRecorderRef.current = recorder;
      setRecording(true); startTimer();
    } catch (err) { showErrorToast("Recording failed: " + err.message); }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop(); setRecording(false); stopTimer(); clearInterval(drawIntervalRef.current);
    [webcamVideoStreamRef, webcamAudioStreamRef, screenStreamRef].forEach(ref => ref.current?.getTracks().forEach(track => track.stop()));
    offscreenVideosRef.current.forEach(v => { v.pause(); v.srcObject = null; v.remove(); });
    offscreenVideosRef.current = []; webcamVideoRef.current = null;
  };

  const toggleWebcam = async () => {
    if (webcamEnabledRef.current) {
      webcamVideoStreamRef.current?.getTracks().forEach(t => t.stop());
      webcamVideoRef.current?.remove(); webcamVideoRef.current = null;
      webcamEnabledRef.current = false; setWebcamEnabled(false);
    } else {
      try {
        const webcamVideoStream = await navigator.mediaDevices.getUserMedia({ video: true });
        webcamVideoStreamRef.current = webcamVideoStream;
        const webcamVideo = document.createElement("video");
        webcamVideo.srcObject = webcamVideoStream; webcamVideo.muted = true; webcamVideo.playsInline = true;
        webcamVideo.style.position = "absolute"; webcamVideo.style.left = "-9999px";
        document.body.appendChild(webcamVideo);
        webcamVideo.onloadedmetadata = () => webcamVideo.play();
        webcamVideoRef.current = webcamVideo;
        offscreenVideosRef.current.push(webcamVideo);
        webcamEnabledRef.current = true; setWebcamEnabled(true);
      } catch (err) { showErrorToast("Failed to enable webcam: " + err.message); }
    }
  };

  const handleRoleTypeChange = (e) => {
    const value = e.target.value;
    setRoleType(value);
    setSelectedRole("");
  };

  const handleSelectedRoleChange = (e) => {
    const value = e.target.value;
    setSelectedRole(value);
  };

  // Opposite roles logic
  const visibleRoles =
    roleType === "NON_TECH" ? techRoles :
      roleType === "TECH" ? nonTechRoles :
        [];
 
  const goToStep = (nextStep) => {
    setErrors({});
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNext = () => {
    const ok = validateStep(step);
    if (!ok) return;
    goToStep(Math.min(3, step + 1));
  };

  const handleBack = () => goToStep(Math.max(1, step - 1));

  return (
    <>
      {/* <Navbar /> */}
      <div className="relative py-24 px-4 text-center bg-cover bg-center" style={{ backgroundImage: `url($'')` }}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-black/50"></div>
        <div className="relative max-w-4xl mx-auto text-white">
          <h1 className="text-5xl font-bold mb-2">Work with Us</h1>
          <p className="text-gray-200 text-lg">Teach thousands of students through live classes</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-12 px-6">
        <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-10 space-y-10 border border-gray-200">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-gray-700">
              <div className="font-semibold text-gray-900">Application</div>
              <div className="text-gray-600">Date: {formData.applicationDate}</div>
            </div>
            <StepLine step={step} />
          </div>

          {step === 1 && (
            <Section color="bg-gradient-to-r from-blue-50 to-white/80">
              <h3 className="text-2xl font-semibold border-b pb-2 text-center">
                <span style={{ color: "orange" }}>Personal</span>{" "}
                <span style={{ color: "black" }}>Information</span>
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                <Input name="fullName" label="Full Name" placeholder="Enter your full name" value={formData.fullName} onChange={handleChange} required error={errors.fullName} />
                <Input name="dob" label="DOB" placeholder="30/04/2000" type="date" value={formData.dob} onChange={handleChange} required error={errors.dob} />
                <Input name="phone" label="Phone" placeholder="Enter your phone number" value={formData.phone} onChange={handleChange} required error={errors.phone} />
                <Input name="email" label="Email" placeholder="Enter your email " type="email" value={formData.email} onChange={handleChange} error={errors.email} />
                <CityInput {...{ formData, setFormData, statesCities, cityQuery, setCityQuery, filteredCities, setFilteredCities, showCityDropdown, setShowCityDropdown }} error={errors.city} />
                <Input name="state" label="State" placeholder="Enter your state" value={formData.state} onChange={handleChange} required error={errors.state} />
                <SelectInput name="gender" label="Gender" value={formData.gender} onChange={handleChange} options={["Male", "Female", "Other"]} required error={errors.gender} />
                <SelectInput name="maritalStatus" label="Marital Status" value={formData.maritalStatus} onChange={handleChange} options={["Single", "Married"]} required error={errors.maritalStatus} />
              </div>
            </Section>
          )}

          {step === 2 && (
            <Section color="bg-gradient-to-r from-blue-50 to-white/80">
              <h3 className="text-2xl font-semibold border-b pb-2 text-center">
                <span className="text-black">Role &</span>{" "}
                <span className="text-orange-500">Background</span>
              </h3>

              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <Input
                  name="qualification"
                  label="Qualification"
                  placeholder="Your highest qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  required
                  error={errors.qualification}
                />

                <SelectInput
                  name="experienceLevel"
                  label="Experience"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  required
                  error={errors.experienceLevel}
                  options={["0-1", "1-3", "3-5", "5+"]}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <Input
                  name="subjects"
                  label="Subjects You Can Teach"
                  placeholder="e.g. Math, Physics"
                  value={formData.subjects}
                  onChange={handleChange}
                  required={roleType === "NON_TECH"}
                  error={errors.subjects}
                />

                <div>
                  <label className="block font-medium mb-2 mt-[-5px]">
                    Select Role <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <select
                      value={roleType}
                      onChange={handleRoleTypeChange}
                      className={`w-full border rounded-xl px-4 py-2 text-sm
          transition-all focus:ring-2 focus:ring-orange-400
          ${errors.roleType ? "border-red-500" : "border-gray-300"}`}
                    >
                      <option value="">Choose Role Type</option>
                      <option value="NON_TECH">Teaching</option>
                      <option value="TECH">Non-Teaching</option>
                    </select>

                    {errors.roleType && (
                      <p className="text-red-500 text-sm mt-1">{errors.roleType}</p>
                    )}
                  </div>

                  {roleType && (
                    <div className="mt-3 animate-slideDown">
                      <div className="flex gap-2">
                        <select
                          value={selectedRole}
                          onChange={handleSelectedRoleChange}
                          required
                          className={`w-full border rounded-xl px-4 py-2 text-sm
              transition-all focus:ring-2 focus:ring-orange-400
              ${errors.role ? "border-red-500" : "border-orange-400 shadow-md"}`}
                        >
                          <option value="">Choose Your Role</option>
                          {visibleRoles.map((role) => (
                            <option key={role.id} value={role.applyingFor}>
                              {role.applyingFor}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setRoleType("");
                            setSelectedRole("");
                          }}
                          className="px-4 rounded-xl bg-orange-100 text-orange-700 hover:bg-orange-200 transition"
                          title="Change role type"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  )}

                  {errors.role && (
                    <p className="text-red-500 text-sm mt-1">{errors.role}</p>
                  )}
                </div>
              </div>
            </Section>
          )}

          {step === 3 && (
            <>
              <Section color="bg-gradient-to-r from-blue-50 to-white/80">
                <h3 className="text-2xl font-semibold border-b pb-2 text-center">
                  <span className="text-black">Compensation &</span>{" "}
                  <span className="text-orange-500">Uploads</span>
                </h3>

                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block font-medium mb-1">
                      Current Salary <span className="text-red-500">*</span>
                    </label>

                    {!salaryMode.current ? (
                      <select
                        className="w-full border rounded-lg px-3 py-1.5 text-sm h-[42px]"
                        onChange={(e) =>
                          setSalaryMode((prev) => ({ ...prev, current: e.target.value }))
                        }
                      >
                        <option value="">Select salary type</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Annual">Annual (LPA)</option>
                      </select>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          name="currentSalary"
                          value={formData.currentSalary}
                          onChange={(e) => handleSalaryChange(e, salaryMode.current)}
                          placeholder={
                            salaryMode.current === "Monthly"
                              ? "Enter monthly salary"
                              : "Enter LPA (e.g. 5.5)"
                          }
                          className="w-full border rounded-lg px-3 py-1.5 text-sm h-[42px]"
                        />
                        <button
                          type="button"
                          className="px-3 bg-gray-200 rounded h-[42px]"
                          onClick={() => {
                            setSalaryMode((prev) => ({ ...prev, current: "" }));
                            setFormData((prev) => ({ ...prev, currentSalary: "" }));
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    )}
                    {errors.currentSalary && (
                      <p className="text-red-500 text-sm mt-1">{errors.currentSalary}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-medium mb-1">
                      Expected Salary <span className="text-red-500">*</span>
                    </label>

                    {!salaryMode.expected ? (
                      <select
                        className="w-full border rounded-lg px-3 py-1.5 text-sm h-[42px]"
                        onChange={(e) =>
                          setSalaryMode((prev) => ({ ...prev, expected: e.target.value }))
                        }
                      >
                        <option value="">Select salary type</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Annual">Annual (LPA)</option>
                      </select>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          name="expectedSalary"
                          value={formData.expectedSalary}
                          onChange={(e) => handleSalaryChange(e, salaryMode.expected)}
                          placeholder={
                            salaryMode.expected === "Monthly"
                              ? "Enter monthly salary"
                              : "Enter LPA (e.g. 10)"
                          }
                          className="w-full border rounded-lg px-3 py-1.5 text-sm h-[42px]"
                        />
                        <button
                          type="button"
                          className="px-3 bg-gray-200 rounded h-[42px]"
                          onClick={() => {
                            setSalaryMode((prev) => ({ ...prev, expected: "" }));
                            setFormData((prev) => ({ ...prev, expectedSalary: "" }));
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    )}
                    {errors.expectedSalary && (
                      <p className="text-red-500 text-sm mt-1">{errors.expectedSalary}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-medium mb-1">
                    Upload Resume
                    {roleType === "TECH" && <span className="text-red-500">*</span>}
                    {roleType === "NON_TECH" && <span className="text-gray-500 text-sm"> (Optional)</span>}
                  </label>
                  <input
                    ref={fileRef}
                    type="file"
                    name="resume"
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-3 py-2 text-sm h-[42px] ${errors.resume ? "border-red-500" : ""}`}
                  />
                  {errors.resume && <p className="text-red-500 text-sm mt-1">{errors.resume}</p>}
                </div>

                <div>
                  <label className="block font-medium mb-1">Video Profile Link (YouTube / Instagram / Other) - Optional</label>
                  <input
                    type="text"
                    name="videoUrl"
                    value={formData.videoUrl}
                    onChange={handleChange}
                    placeholder="Paste Video URL"
                    className="w-full border rounded-lg px-3 py-2 text-sm h-[42px]"
                  />
                </div>
              </Section>

              <Section title="Intro Video" color="bg-gradient-to-r from-blue-50 to-white/80">
                <VideoSection {...{ openRecordModal, formData, showVideoInForm, setShowVideoInForm, videoURL, handleRerecord, handleRemoveVideo, selectedRole, selectedRoleDesc }} />
                {errors.introVideo && <p className="text-red-500 text-sm mt-2">{errors.introVideo}</p>}
              </Section>
            </>
          )}

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1 || loading}
              className="px-6 py-3 rounded-xl border border-gray-300 bg-white text-gray-800 shadow-sm disabled:opacity-40"
            >
              Back
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={loading}
                className="px-10 py-3 rounded-xl shadow-lg hover:scale-105 transition-transform disabled:opacity-50 text-white"
                style={{ backgroundColor: "#f57200" }}
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r to-indigo-700 text-white px-10 py-3 rounded-xl shadow-lg hover:scale-105 transition-transform disabled:opacity-50"
                style={{ backgroundColor: "#f57200" }}
                onClick={() => validateStep(3)}
              >
                {loading ? "Submitting..." : "Submit Application"}
              </button>
            )}
          </div>
        </form>
      </div>

      {openVideoModal && <VideoModal {...{ videoRef, canvasRef, videoURL, recording, formatTime, seconds, webcamEnabled, toggleWebcam, startCapture, stopRecording, setOpenVideoModal, handleRerecord }} />}
    </>
  );
};


const Section = ({ title, children, color }) => (
  <section className={`${color} relative rounded-xl p-6 shadow-md border border-gray-200 space-y-6`}>
    <h3 className="text-2xl font-semibold border-b pb-2 text-center">{title}</h3>
    {children}
  </section>
);

const StepLine = ({ step }) => {
  const steps = [
    { n: 1, title: "Personal" },
    { n: 2, title: "Role" },
    { n: 3, title: "Submit" },
  ];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {steps.map((s, idx) => {
            const isActive = step === s.n;
            const isDone = step > s.n;
            const dotClass = isActive
              ? "bg-orange-500 text-white ring-4 ring-orange-100"
              : isDone
                ? "bg-orange-500 text-white"
                : "bg-gray-200 text-gray-700";

            const textClass = isActive ? "text-gray-900" : "text-gray-500";

            return (
              <React.Fragment key={s.n}>
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold ${dotClass}`}>
                    {isDone ? "✓" : s.n}
                  </div>
                  <div className={`text-sm font-semibold truncate ${textClass}`}>
                    {s.title}
                  </div>
                </div>

                {idx < steps.length - 1 && (
                  <div className="flex-1 min-w-[24px]">
                    <div className={`h-1 rounded ${step > s.n ? "bg-orange-400" : "bg-gray-200"}`} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="text-xs font-medium text-gray-600 whitespace-nowrap">
          Step {step} of 3
        </div>
      </div>
    </div>
  );
};



const Input = ({ name, label, value, onChange, type = "text", placeholder, required = false, error }) => (
  <div>
    <label className="block font-medium mb-1">
      {label}{required && <span className="text-red-500"> *</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full border rounded-lg px-3 py-1.5 text-sm"
    />
    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);

const SelectInput = ({ name, label, value, onChange, options = [], required = false, error }) => (
  <div>
    <label className="block font-medium mb-1">
      {label}{required && <span className="text-red-500"> *</span>}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full border rounded-lg px-3 py-1.5 text-sm"
    >
      <option value="">Select {label}</option>
      {options.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
    </select>
    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);


const Error = ({ msg }) => <p className="text-red-500 text-sm mt-1">{msg}</p>;
const CityInput = ({
  formData,
  setFormData,
  statesCities,
  cityQuery,
  setCityQuery,
  filteredCities,
  setFilteredCities,
  showCityDropdown,
  setShowCityDropdown,
  error
}) => (
  <div className="relative">
    <label className="block font-medium mb-1">
      City <span className="text-red-500">*</span>
    </label>
    <input
      type="text"
      name="city"
      value={formData.city}
      placeholder="Type to search city"
      onChange={(e) => {
        const val = e.target.value;
        setFormData((prev) => ({ ...prev, city: val }));
        setCityQuery(val);
        if (val.length) {
          const filtered = statesCities
            .map((s) => ({
              state: s.state,
              cities: s.cities.filter((c) =>
                c.toLowerCase().includes(val.toLowerCase())
              ),
            }))
            .filter((s) => s.cities.length);
          setFilteredCities(filtered);
          setShowCityDropdown(true);
        } else {
          setShowCityDropdown(false);
        }
      }}
      onFocus={() => cityQuery && setShowCityDropdown(true)}
      onBlur={() => setTimeout(() => setShowCityDropdown(false), 200)}
      className={`w-full border rounded-lg px-3 py-1.5 text-sm ${error ? "border-red-500" : ""
        }`}
    />

    {showCityDropdown && filteredCities.length > 0 && (
      <ul className="absolute z-50 w-full max-h-40 overflow-auto border bg-white rounded-lg mt-1 shadow-lg">
        {filteredCities.map((s, idx) => (
          <li key={idx}>
            <div className="font-semibold px-2 py-1 bg-gray-100 border-b">
              {s.state}
            </div>
            {s.cities.map((c, i) => (
              <div
                key={i}
                className="px-2 py-1 hover:bg-gray-200 cursor-pointer"
                onClick={() => {
                  setFormData((prev) => ({
                    ...prev,
                    city: c,
                    state: s.state   // auto-fill state here
                  }));
                  setCityQuery(c);
                  setShowCityDropdown(false);
                }}
              >
                {c}
              </div>

            ))}
          </li>
        ))}
      </ul>
    )}

    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);


const VideoSection = ({ openRecordModal, formData, showVideoInForm, setShowVideoInForm, videoURL, handleRerecord, handleRemoveVideo, selectedRole, selectedRoleDesc }) => (
  <div className="bg-gray-50 rounded-2xl px-6 py-6 space-y-4 shadow-md border border-gray-200">
    <div className="flex justify-between items-start gap-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Record your intro video
          <span className="text-red-500">*</span>
        </h3>
        <button type="button" onClick={openRecordModal} className="inline-flex items-center gap-2 text-gray-800 px-3 py-1 text-sm font-medium rounded hover:opacity-90 transition" style={{ backgroundColor: "#cc8e51b2" }}><span className="font-bold">+</span> Record video</button>
        {formData.introVideo && <div className="flex gap-2 mt-2 flex-wrap">
          <button type="button" onClick={() => setShowVideoInForm(true)} className="bg-white border px-3 py-1 rounded-lg text-sm hover:bg-gray-100 transition">View</button>
          <button type="button" onClick={handleRerecord} className="bg-black text-white px-3 py-1 rounded-lg text-sm hover:opacity-90 transition">Re-record</button>
          <button type="button" onClick={handleRemoveVideo} className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:opacity-90 transition">Remove</button>
        </div>}
      </div>
      <div className="text-sm text-gray-700 mt-1 space-y-1">
        {selectedRole && <div className="mt-4 p-4 border rounded-lg bg-gray-50 text-gray-800"><p>{selectedRoleDesc}</p></div>}
      </div>
    </div>
    {showVideoInForm && videoURL && <video src={videoURL} controls className="rounded-lg w-full max-h-64 mt-2 shadow-lg" />}
  </div>
);

const VideoModal = ({ videoRef, canvasRef, videoURL, recording, formatTime, seconds, webcamEnabled, toggleWebcam, startCapture, stopRecording, setOpenVideoModal, handleRerecord }) => (
  <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
    <div className="bg-white rounded-xl p-6 w-[900px] relative">
      <button onClick={() => setOpenVideoModal(false)} className="absolute top-3 right-3" type="button">✕</button>
      <h2 className="text-xl font-bold mb-4">Record Intro Video</h2>
      <canvas ref={canvasRef} width="1480" height="800" className="hidden" />
      {!videoURL ? <>
        <video ref={videoRef} autoPlay playsInline muted className="w-full border rounded shadow bg-black mb-4 h-[420px]" />
        <div className="flex gap-4 items-center">
          <button type="button" onClick={toggleWebcam} className={`px-4 py-2 rounded text-white ${webcamEnabled ? "bg-green-600" : "bg-gray-500"}`}>{webcamEnabled ? "Camera Enabled" : "Enable Camera"}</button>
          {!recording && <button type="button" onClick={startCapture} disabled={!webcamEnabled} className={`px-4 py-2 rounded text-white ${webcamEnabled ? "bg-blue-600" : "bg-blue-300 cursor-not-allowed"}`}>Start Recording</button>}
          {recording && <div className="flex items-center gap-3 ml-auto"><span className="text-red-600 font-semibold">REC</span><span className="font-bold text-gray-800">{formatTime(seconds)}</span><button type="button" onClick={stopRecording} className="bg-red-600 text-white px-4 py-2 rounded">Stop</button></div>}
        </div>
      </> : <div className="flex flex-col gap-4 items-center"><video src={videoURL} controls className="w-full border rounded shadow" /><div className="flex gap-3"><button type="button" onClick={handleRerecord} className="bg-gray-200 px-6 py-2 rounded-lg">Re-record</button><button type="button" onClick={() => setOpenVideoModal(false)} className="bg-black text-white px-6 py-2 rounded-lg">Done</button></div></div>}
    </div>
  </div>
);

export default Career;

