import { API } from "@/api/Axios";
import { useAuthStore } from "@/store/useAuthStore";
import React, { useEffect, useState } from "react";

const School = () => {
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = user?.role === "admin" && !user?.schoolId;

  const [schools, setSchools] = useState([]);
  const school = schools[0] || null;

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [address, setAddress] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSchool = async () => {
    try {
      const res = await API.get("/api/schools/manage");
      setSchools(res.data.schools || []);
    } catch (error) {
      console.log(error);
      setError("Failed to load school");
    }
  };

  const approveSchool = async (schoolId) => {
    try {
      await API.post(`/api/schools/${schoolId}/approve`);
      setSuccess("School approved");
      fetchSchool();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to approve school");
    }
  };

  useEffect(() => {
    fetchSchool();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("School name is required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/api/schools", {
        name: name.trim(),
        code: code.trim(),
        address: address.trim(),
      });
      setName("");
      setCode("");
      setAddress("");
      setSuccess("School created successfully");
      fetchSchool();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create school");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : "—");

  const statusBadge = (status) => (
    <span
      className={`px-2 py-1 text-xs font-semibold rounded ${status === "approved" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}
    >
      {status === "approved" ? "Approved" : "Pending"}
    </span>
  );

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-foreground">ADMINISTRATOR</h1>
        <p className="ml-2">{isPlatformAdmin ? "Manage Schools" : "School"}</p>
      </div>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50 max-w-md">
          <span className="text-sm">{error}</span>
        </div>
      )}
      {success && (
        <div className="p-2 mb-4 border border-green-300 bg-green-50 max-w-md">
          <span className="text-sm">{success}</span>
        </div>
      )}

      {/* School Details */}
      {!isPlatformAdmin && (
        <div className="mb-8">
          <h2 className="mb-3 text-xl font-bold">School</h2>
          {!school ? (
            <p className="text-gray-500">No school found for this account.</p>
          ) : (
            <div className="max-w-2xl p-4 border rounded">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">{school.name}</h3>
                {statusBadge(school.status)}
              </div>
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-gray-500">Code</dt>
                  <dd className="font-medium">{school.code || "—"}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Address</dt>
                  <dd className="font-medium">{school.address || "—"}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Status</dt>
                  <dd className="font-medium">{school.status === "approved" ? "Approved" : "Pending approval"}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Registered</dt>
                  <dd className="font-medium">{formatDate(school.createdAt)}</dd>
                </div>
                {school.createdBy && (
                  <div className="sm:col-span-2">
                    <dt className="text-gray-500">Admin</dt>
                    <dd className="font-medium">
                      {school.createdBy.name || school.createdBy.email}
                      {school.createdBy.name && school.createdBy.email && ` (${school.createdBy.email})`}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      )}

      {/* Create School Form — platform admin only */}
      {isPlatformAdmin && (
        <form onSubmit={handleSubmit} className="max-w-2xl p-4 mb-8 border rounded">
          <h2 className="mb-4 text-lg font-bold">Create School</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="name" className="block mb-2 text-sm font-medium">
                School Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. University of Lagos"
                className="w-full px-3 py-2 border rounded"
                disabled={isLoading}
              />
            </div>
            <div>
              <label htmlFor="code" className="block mb-2 text-sm font-medium">
                Code
              </label>
              <input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. UNILAG"
                className="w-full px-3 py-2 border rounded"
                disabled={isLoading}
              />
            </div>
            <div>
              <label htmlFor="address" className="block mb-2 text-sm font-medium">
                Address
              </label>
              <input
                id="address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 border rounded"
                disabled={isLoading}
              />
            </div>
          </div>
          <button type="submit" className="px-4 py-2 mt-4 border rounded hover:bg-gray-100" disabled={isLoading}>
            {isLoading ? "Creating..." : "Create School"}
          </button>
        </form>
      )}

      {/* Schools List — platform admin only */}
      {isPlatformAdmin && (
        <>
          <h2 className="mb-3 text-xl font-bold">Schools ({schools.length})</h2>
          {schools.length === 0 ? (
            <p className="text-gray-500">No schools yet.</p>
          ) : (
            <div className="space-y-2">
              {schools.map((s) => (
                <div key={s._id} className="flex items-center justify-between gap-4 p-3 border rounded">
                  <div className="flex items-center gap-4">
                    <span className="font-medium">{s.name}</span>
                    {s.code && <span className="text-sm text-gray-500">{s.code}</span>}
                    {s.address && <span className="text-sm text-gray-500">{s.address}</span>}
                    {s.createdBy?.email && <span className="text-sm text-gray-500">by {s.createdBy.email}</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    {statusBadge(s.status)}
                    {s.status === "pending" && (
                      <button onClick={() => approveSchool(s._id)} className="px-3 py-1 text-sm border rounded hover:bg-gray-100">
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default School;
