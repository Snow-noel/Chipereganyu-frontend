import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";

export default function GroupDetail() {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadAll() {
    setLoading(true);
    const [groupRes, ledgerRes] = await Promise.all([
      api.get(`/groups/${id}`),
      api.get(`/groups/${id}/ledger`),
    ]);
    setGroup(groupRes.data);
    setLedger(ledgerRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, [id]);

  async function startCycle() {
    setMessage("");
    try {
      const res = await api.post(`/groups/${id}/cycles`, {});
      setMessage(
        `Cycle ${res.data.cycle_number} started for ${res.data.members_included} members`,
      );
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to start cycle");
    }
  }

  async function markPaid(contributionId) {
    await api.patch(`/contributions/${contributionId}/pay`);
    loadAll();
  }

  async function recordPayout() {
    setMessage("");
    try {
      const res = await api.post(`/groups/${id}/payout`, {
        cycle_number: group.cycle_count,
      });
      setMessage(`Payout of MWK ${res.data.amount} recorded`);
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to record payout");
    }
  }

  if (loading || !group) return <div className="p-8">Loading...</div>;

  const statusColor = {
    paid: "text-green-600",
    late: "text-yellow-600",
    missed: "text-red-600",
    pending: "text-slate-400",
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/" className="text-blue-600 text-sm">
          &larr; Back to groups
        </Link>

        <div className="bg-white p-5 rounded-lg shadow">
          <h1 className="text-2xl font-bold">{group.name}</h1>
          <p className="text-slate-500">
            MWK {group.contribution_amount} / {group.frequency} — cycle{" "}
            {group.cycle_count}
          </p>
          {group.description && <p className="mt-2">{group.description}</p>}

          <div className="flex gap-3 mt-4">
            <button
              onClick={startCycle}
              className="bg-blue-600 text-white px-4 py-2 rounded text-sm"
            >
              Start New Cycle
            </button>
            <button
              onClick={recordPayout}
              className="bg-green-600 text-white px-4 py-2 rounded text-sm"
            >
              Record Next Payout
            </button>
            <Link
              to={`/groups/${id}/loan-readiness`}
              className="bg-purple-600 text-white px-4 py-2 rounded text-sm"
            >
              Loan Readiness Report
            </Link>
          </div>
          {message && <p className="text-sm mt-3 text-slate-700">{message}</p>}
        </div>

        <div className="bg-white p-5 rounded-lg shadow">
          <h2 className="font-semibold mb-3">Members (rotation order)</h2>
          <div className="space-y-2">
            {group.members.map((m) => (
              <div
                key={m.id}
                className="flex justify-between text-sm border-b pb-2"
              >
                <span>
                  #{m.payout_order} {m.name}{" "}
                  <span className="text-slate-400">({m.role})</span>
                </span>
                <span
                  className={
                    m.has_received ? "text-green-600" : "text-slate-400"
                  }
                >
                  {m.has_received ? "Received payout" : "Waiting"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg shadow">
          <h2 className="font-semibold mb-3">Ledger</h2>
          <div className="space-y-2">
            {ledger.length === 0 && (
              <p className="text-slate-500 text-sm">
                No contributions yet — start a cycle.
              </p>
            )}
            {ledger.map((c) => (
              <div
                key={c.id}
                className="flex justify-between items-center text-sm border-b pb-2"
              >
                <span>
                  Cycle {c.cycle_number} — {c.name}
                </span>
                <span className="flex items-center gap-3">
                  <span className={statusColor[c.status]}>{c.status}</span>
                  {c.status === "pending" && (
                    <button
                      onClick={() => markPaid(c.id)}
                      className="text-blue-600 underline text-xs"
                    >
                      Mark paid
                    </button>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
