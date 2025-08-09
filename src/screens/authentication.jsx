import React, { useState } from "react";
import { LoginCpt, RegisterCpt } from "../components";
import { IssuesCloseOutlined } from "@ant-design/icons";

export default function Authentication() {
  const [switchState, setSwitchState] = useState(0);

  return (
    <div
      className={`w-full h-[100vh] bg-[whitesmoke] flex items-center justify-center`}
    >
      <div className={`bg-white p-10 w-[500px] shadow-xl rounded-md`}>
        <div className="flex flex-row gap-2 pb-4">
          <IssuesCloseOutlined className="text-2xl text-green-500" />
          <span className="text-lg font-bold text-gray-500">
            SmartClaimSystem
          </span>
        </div>

        {switchState === 0 ? (
          <LoginCpt setSwitchState={setSwitchState} />
        ) : (
          <RegisterCpt setSwitchState={setSwitchState} />
        )}
      </div>
    </div>
  );
}
