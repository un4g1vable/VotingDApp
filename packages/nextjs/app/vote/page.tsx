"use client";

import { useState } from "react";
import Link from "next/link";
import { ballot, question } from "../question";
import { zeroAddress } from "viem";
import { hardhat } from "viem/chains";
import {
  useAccount,
  useConnect,
  useDisconnect,
  usePublicClient,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from "wagmi";

export default function Ballot() {
  const { address, chainId } = useAccount();
  const { disconnect } = useDisconnect();
  const { connectors, connectAsync } = useConnect();
  const { switchChainAsync } = useSwitchChain();
  const { data: already, refetch } = useReadContract({
    ...ballot,
    chainId: 31337,
    query: { enabled: !!address },
    functionName: "hasVoted",
    args: [address ?? zeroAddress],
  });
  const { writeContractAsync } = useWriteContract();
  const client = usePublicClient({ chainId: 31337 });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function act(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      if (e instanceof Error && e.message.includes("not been authorized")) {
        setMessage("У MetaMask нет разрешения на отправку. Переподключите аккаунт и разрешите сайту сеть Hardhat.");
        return;
      }
      setMessage("Действие не выполнено. " + (e instanceof Error ? e.message.split("\n")[0] : "Проверьте кошелёк."));
    } finally {
      setBusy(false);
    }
  }
  async function connect() {
    const wallet = connectors.find(c => c.id === "io.metamask") ?? connectors.find(c => c.name === "MetaMask");
    if (!wallet) throw new Error("Откройте страницу в браузере с MetaMask.");
    await connectAsync({ connector: wallet });
  }
  async function cast(support: boolean) {
    setMessage("Ожидается подтверждение кошелька и включение в блок…");
    if (!client) throw new Error("Сеть недоступна");
    const hash = await writeContractAsync({
      ...ballot,
      account: address,
      chainId: 31337,
      functionName: "vote",
      args: [support],
    });
    const receipt = await client.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error("Транзакция не подтверждена.");
    setMessage("Голос принят. Транзакция " + hash);
    await refetch();
  }
  return (
    <article className="ballot">
      <p className="eyebrow">Бюллетень</p>
      <h1>{question}</h1>
      <p>{address ? "Подключённый адрес: " + address : "Подключите кошелёк, чтобы проголосовать."}</p>
      {address && (
        <button
          className="account-switch"
          disabled={busy}
          onClick={() => {
            disconnect();
            setMessage("");
          }}
        >
          Отключить кошелёк
        </button>
      )}
      {!address ? (
        <button className="vote-action" disabled={busy} onClick={() => act(connect)}>
          Подключить MetaMask
        </button>
      ) : chainId !== hardhat.id ? (
        <button
          className="vote-action"
          disabled={busy}
          onClick={() =>
            act(async () => {
              await switchChainAsync({ chainId: hardhat.id });
            })
          }
        >
          Выбрать сеть Hardhat
        </button>
      ) : already ? (
        <p className="recorded">Голос этого адреса уже учтён.</p>
      ) : (
        <div className="choices">
          {[true, false].map(s => (
            <button
              key={String(s)}
              className="vote-action"
              disabled={busy || already === undefined}
              onClick={() => act(() => cast(s))}
            >
              {s ? "За" : "Против"}
            </button>
          ))}
        </div>
      )}
      <p role="status" className="status">
        {message}
      </p>
      <Link href="/">Посмотреть результаты →</Link>
    </article>
  );
}
