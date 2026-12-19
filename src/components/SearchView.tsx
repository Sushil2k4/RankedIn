import { useState } from "react";
import { Search } from "lucide-react";
import { params, useRemote } from "../api";
import type { Candidate } from "../types";
import { Heading, Notice, Empty } from "../ui";
import { People } from "./People";
export default function SearchView() {
  const [path, set] = useState("");
  const results = useRemote<Candidate[]>(path);
  return (
    <>
      <Heading title="Skill search">
        Search by exact skill name, minimum experience or a phrase in the education field.
      </Heading>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          set("search?" + params(Object.fromEntries(Array.from(form, ([k, v]) => [k, String(v).trim()]))));
        }}
        onReset={() => set("")}
      >
        <div className="filters">
          <label>
            Skill
            <input name="skill" placeholder="Python" />
          </label>
          <label>
            Minimum years
            <input name="min_exp" type="number" min="0" step="any" placeholder="0" />
          </label>
          <label>
            Education contains
            <input name="education_token" placeholder="Computer Science" />
          </label>
        </div>
        <div className="actions">
          <button className="action primary">
            Search <Search size={17} />
          </button>
          <button type="reset" className="link">
            Clear
          </button>
        </div>
      </form>
      <Notice {...results} />
      {results.data ? (
        <>
          <h2 style={{ marginBlock: 28 }}>
            {results.data.length} {results.data.length === 1 ? "result" : "results"}
          </h2>
          <People items={results.data} />
        </>
      ) : (
        !path && <Empty>Leave all fields blank to find everyone in the pool.</Empty>
      )}
    </>
  );
}
