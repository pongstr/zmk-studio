import React, {
  SetStateAction,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
} from "react";
import { ConnectionContext } from "../context/ConnectionContext";

import { call_rpc } from "./logging";

import { Request, RequestResponse } from "@zmkfirmware/zmk-studio-ts-client";
import { LockStateContext } from "../context/LockStateContext";
import { LockState } from "@zmkfirmware/zmk-studio-ts-client/core";

export function useConnectedDeviceData<T>(
  req: Omit<Request, "requestId">,
  response_mapper: (resp: RequestResponse) => T | undefined,
  requireUnlock?: boolean
): [T | undefined, React.Dispatch<SetStateAction<T | undefined>>] {
  const connection = useContext(ConnectionContext);
  const lockState = useContext(LockStateContext);
  const [data, setData] = useState<T | undefined>(undefined);
  const reqKey = JSON.stringify(req);
  const mapResponse = useEffectEvent((resp: RequestResponse) =>
    response_mapper(resp)
  );

  useEffect(() => {
    if (
      !connection.conn ||
      (requireUnlock &&
        lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED)
    ) {
      setData(undefined);
      return;
    }

    async function startRequest() {
      setData(undefined);
      if (!connection.conn) {
        return;
      }

      const request = JSON.parse(reqKey) as Omit<Request, "requestId">;
      const response = mapResponse(await call_rpc(connection.conn, request));

      if (!ignore) {
        setData(response);
      }
    }

    let ignore = false;
    startRequest();

    return () => {
      ignore = true;
    };
  }, [connection, lockState, requireUnlock, reqKey]);

  return [data, setData];
}
