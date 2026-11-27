import React from "react";

const CreateGroup = () => {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">{selectionModeType === "create-group" ? "Create A Group" : "Add Students to Group"}</h2>
          <button onClick={cancelSelection} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="w-5 h-5 text-foreground/60" />
          </button>
        </div>

        {selectionModeType === "create-group" && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-foreground/70 mb-2">Group Name</label>
            <input
              type="text"
              placeholder="Enter group name..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="input py-2 px-3"
            />
          </div>
        )}

        <div className="mb-4">
          <h3 className="font-semibold text-foreground/80 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Select Students to Add
          </h3>
          <p className="text-sm text-foreground/60 mt-1">{unassignedStudents.length} unassigned students available</p>
        </div>

        {unassignedStudents.length === 0 ? (
          <div className="text-center py-8 text-foreground/60">
            <Users className="w-12 h-12 mx-auto text-foreground/20 mb-2" />
            <p>No unassigned students available</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {unassignedStudents.map((stu) => (
              <div
                key={stu._id}
                onClick={() => toggleSelection(stu._id)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedStudents.includes(stu._id) ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">{stu.accountId.name}</h3>
                    <p className="text-sm text-foreground/60">{stu.accountId.email}</p>
                  </div>
                  {selectedStudents.includes(stu._id) && (
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-border">
          <button
            onClick={selectionModeType === "create-group" ? createGroup : addStudentToGroup}
            disabled={selectedStudents.length === 0 || (selectionModeType === "create-group" && !groupName.trim())}
            className={`btn btn-primary ${
              selectedStudents.length === 0 || (selectionModeType === "create-group" && !groupName.trim()) ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {selectionModeType === "create-group" ? "Create Group" : "Add to Group"}
          </button>
          <button onClick={cancelSelection} className="btn btn-outline">
            Cancel
          </button>
          {selectedStudents.length > 0 && (
            <span className="ml-auto text-sm text-foreground/60">
              {selectedStudents.length} student{selectedStudents.length > 1 ? "s" : ""} selected
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateGroup;
