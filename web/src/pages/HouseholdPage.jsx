import React from 'react'

export default function HouseholdPage({household, members}) {
  if (!household) {
    return <div className="p-4 text-center text-gray-600">No household selected</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">{household.name}</h2>
      {members && members.length > 0 && (
        <div className="bg-white rounded-lg p-4">
          <h3 className="font-semibold mb-2">Members</h3>
          {members.map(m => (
            <div key={m.id} className="p-2 bg-gray-100 rounded mb-1">
              {m.name} {m.dob && `(DOB: ${m.dob})`}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
