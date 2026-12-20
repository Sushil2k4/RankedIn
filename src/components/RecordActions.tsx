import { useState } from "react";
import { useRequest } from "../api";
import { Notice } from "../ui";

export function RecordActions({
  path,
  label,
  edit,
  refresh,
}: {
  path: string;
  label: string;
  edit: () => void;
  refresh: () => void;
}) {
  const request = useRequest();
  const [confirm, show] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState("");
  async function remove() {
    setBusy(true);
    fail("");
    try {
      await request(path, undefined, undefined, "DELETE");
      refresh();
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="actions">
      {confirm ? (
        <>
          <span>Delete {label} permanently?</span>
          <button className="action primary" disabled={busy} onClick={remove}>
            Confirm delete
          </button>
          <button className="link" disabled={busy} onClick={() => show(false)}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <button className="link" onClick={edit}>
            Edit
          </button>
          <button className="link hot" onClick={() => show(true)}>
            Delete
          </button>
        </>
      )}
      <Notice error={error} />
    </div>
  );
}
