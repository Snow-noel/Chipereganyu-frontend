import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";

export default function LoanReadiness() {
  const { id } = useParams();
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/groups/${id}/loan-readiness`).then((res) => {
      setReport(res.data);
      setLoading(false);
    });
  }, [id]);

  const labelColor = {
    Excellent: "bg-green-100 text-green-700",
    Good: "bg-blue-100 text-blue-700",
    Fair: "bg-yellow-100 text-yellow-700",
    "Building history": "bg-slate-100 text-slate-600",
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to={`/groups/${id}`} className="text-blue-600 text-sm">
          &larr; Back to group
        </Link>

        <div className="bg-white p-5 rounded-lg shadow">
          <h1 className="text-2xl font-bold mb-1">Loan Readiness Report</h1>
          <p className="text-slate-500 text-sm mb-5">
            Ranked by financial reliability — built from real contribution
            history, not paperwork.
          </p>

          <div className="space-y-3">
            {report.map((m, i) => (
              <div key={m.user_id} className="border rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">
                    #{i + 1} {m.name}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${labelColor[m.label]}`}
                  >
                    {m.label}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3">
                  <div className="flex-1 bg-slate-100 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full"
                      style={{ width: `${m.score}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-10 text-right">
                    {m.score}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mt-1">
                  {m.paidOnTime}/{m.totalExpected} paid on time ({m.consistency}
                  % consistency) — {m.tenureCycles} cycles active
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
