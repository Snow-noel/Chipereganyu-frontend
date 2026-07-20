import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function Dashboard() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [error, setError] = useState("");

  const [joinId, setJoinId] = useState("");
  const [joinError, setJoinError] = useState("");

  const { user, logout } = useAuth();

  async function loadGroups() {
    setLoading(true);
    const res = await api.get("/groups/mine");
    setGroups(res.data);
    setLoading(false);
  }

  useEffect(() => {
    loadGroups();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/groups", {
        name,
        description,
        contribution_amount: amount,
        frequency,
      });
      setName("");
      setDescription("");
      setAmount("");
      setShowForm(false);
      loadGroups();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create group");
    }
  }

  async function handleJoin(e) {
    e.preventDefault();
    setJoinError("");
    try {
      await api.post(`/groups/${joinId}/join`);
      setJoinId("");
      loadGroups();
    } catch (err) {
      setJoinError(err.response?.data?.error || "Failed to join group");
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Hi, {user?.name}</h1>
          <button onClick={logout} className="text-sm text-red-600">
            Log out
          </button>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded mb-4"
        >
          {showForm ? "Cancel" : "+ Create Group"}
        </button>

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="bg-white p-4 rounded-lg shadow mb-6 space-y-3"
          >
            <input
              type="text"
              placeholder="Group name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="number"
              placeholder="Contribution amount (MWK)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded w-full"
            >
              Create
            </button>
          </form>
        )}

        <form onSubmit={handleJoin} className="flex gap-2 mb-2">
          <input
            type="number"
            placeholder="Group ID to join"
            value={joinId}
            onChange={(e) => setJoinId(e.target.value)}
            className="border rounded px-3 py-2 flex-1"
            required
          />
          <button
            type="submit"
            className="bg-slate-700 text-white px-4 py-2 rounded"
          >
            Join Group
          </button>
        </form>
        {joinError && <p className="text-red-600 text-sm mb-4">{joinError}</p>}

        {loading ? (
          <p>Loading groups...</p>
        ) : groups.length === 0 ? (
          <p className="text-slate-500">You're not in any groups yet.</p>
        ) : (
          <div className="space-y-3 mt-4">
            {groups.map((g) => (
              <Link
                key={g.id}
                to={`/groups/${g.id}`}
                className="block bg-white p-4 rounded-lg shadow hover:shadow-md transition"
              >
                <div className="flex justify-between">
                  <span className="font-semibold">
                    {g.name}{" "}
                    <span className="text-slate-400 text-xs">#{g.id}</span>
                  </span>
                  <span className="text-sm text-slate-500 capitalize">
                    {g.role}
                  </span>
                </div>
                <p className="text-sm text-slate-500">
                  MWK {g.contribution_amount} / {g.frequency}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
