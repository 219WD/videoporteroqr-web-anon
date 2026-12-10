import { useNavigate, useParams } from "react-router-dom";
import { createLogger } from "../utils/logger";
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { saveChatSession } from "../lib/session";

const log = createLogger('qr-page');

type HostInfo = {
  id: string;
  name: string;
  email?: string | null;
  qrCode?: string | null;
  visitorDisplayName?: string | null;
  visitorWelcomeMessage?: string | null;
  visitorStatus?: 'available' | 'off_hours' | 'unavailable';
  effectiveVisitorStatus?: 'available' | 'off_hours' | 'unavailable';
  visitorSchedule?: Array<{ day: number; enabled: boolean; start: string; end: string }>;
};

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

export const useQrPage = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [host, setHost] = useState<HostInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestFullName, setGuestFullName] = useState('');
  const [firstMessage, setFirstMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const qrCode = useMemo(() => code || '', [code]);

  useEffect(() => {
    let active = true;

    async function loadHost() {
      if (!qrCode) {
        setLoading(false);
        setHost(null);
        return;
      }

      setLoading(true);

      try {
        const { data } = await api.get(`/auth/host-by-qr/${encodeURIComponent(qrCode)}`);
        if (!active) {
          return;
        }

        setHost(data?.host || null);
      } catch {
        if (!active) {
          return;
        }

        setHost(null);
        log.warn('host:lookup:failed');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadHost();

    return () => {
      active = false;
    };
  }, [qrCode]);

  async function startFlow() {
    const fullName = normalizeText(guestFullName);
    const initialMessage = normalizeText(firstMessage);

    if (!fullName) {
      setError('Escribi tu nombre completo');
      return;
    }

    if (!initialMessage) {
      setError('Escribi tu primer mensaje');
      return;
    }

    if (!qrCode) {
      setError('No pudimos leer ese QR');
      return;
    }

    if (!host) {
      setError('No pudimos cargar la información del timbre. Intentá nuevamente.');
      return;
    }

    if (host.effectiveVisitorStatus && host.effectiveVisitorStatus !== 'available') {
      setError(host.effectiveVisitorStatus === 'off_hours' ? 'Este timbre está fuera de horario' : 'Este timbre no está disponible en este momento');
      return;
    }

    if (starting) {
      return;
    }

    setError(null);
    setStarting(true);
    try {
      const { data } = await api.post('/auth/guest-sessions', { qrCode, guestName: fullName, initialMessage });
      const conversationId = data?.conversationId;
      if (!conversationId || !data?.guestToken) throw new Error('session_invalid');
      saveChatSession({
        conversationId,
        guestToken: data.guestToken,
        guestFullName: data.guestName || fullName,
        initialMessage,
        qrCode,
        hostName: data.host?.visitorDisplayName || data.host?.name || host?.name || 'Portero',
        hostId: '',
        mode: 'chat',
        expiresAt: data.expiresAt || null,
      });
      navigate(`/chat/${encodeURIComponent(conversationId)}`, { replace: true });
    } catch (requestError: any) {
      setError(requestError?.response?.data?.error || 'No pudimos iniciar la conversacion');
      log.warn('flow:start:failed');
    } finally {
      setStarting(false);
    }
  }

  return {
    props: {
      loading,
      host,
      guestFullName,
      firstMessage,
      startFlow,
      error,
      starting,
    },
    methods: {
      setGuestFullName,
      setFirstMessage,
    }
  }
}
