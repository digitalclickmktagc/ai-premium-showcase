import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminLayout from "../components/AdminLayout";
import EmptyState from "../components/EmptyState";
import FichaDaAgencia from "../components/FichaDaAgencia";
import ConfigFunil from "../components/ConfigFunil";
import StagesPanel from "../components/StagesPanel";
import AutomationPanel from "../components/AutomationPanel";
import MarkedDatesPanel from "../components/MarkedDatesPanel";
import BookingSettings from "../components/BookingSettings";
import CamposPersonalizados from "../components/CamposPersonalizados";
import { useApp } from "../store/AppProvider";

const ABAS = ["agencia", "funil", "quadro", "agenda", "campos"] as const;
type Aba = (typeof ABAS)[number];

/**
 * Parte 2 do pedido: "configuração separada da visualização".
 *
 * Every screen that used to carry create/rename/reorder/delete controls inside
 * the day-to-day view now links here. One address, one pattern.
 */
export default function ConfiguracoesPage() {
  const { calendars, clients } = useApp();
  const [params, setParams] = useSearchParams();

  const pedida = params.get("aba");
  const [tab, setTab] = useState<Aba>(
    ABAS.includes(pedida as Aba) ? (pedida as Aba) : "agencia",
  );
  const [calendarId, setCalendarId] = useState(
    params.get("calendario") ?? calendars[0]?.id ?? "",
  );

  useEffect(() => {
    if (!calendarId && calendars.length) setCalendarId(calendars[0].id);
  }, [calendars, calendarId]);

  function trocarAba(v: string) {
    setTab(v as Aba);
    const novo = new URLSearchParams(params);
    novo.set("aba", v);
    setParams(novo, { replace: true });
  }

  const nomeDoCliente = useMemo(
    () => (id?: string) => clients.find((c) => c.id === id)?.name ?? "sem cliente",
    [clients],
  );

  return (
    <AdminLayout section="configuracoes" title="Configurações">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold">Configurações</h1>
          <p className="text-sm text-muted-foreground">
            Aqui se muda a estrutura: quem é a agência, quais são as etapas do
            funil, as colunas do quadro, os campos que existem. As telas do dia a
            dia ficaram só com o uso — sem botão de criar, renomear ou excluir no
            meio do caminho.
          </p>
        </div>

        <Tabs value={tab} onValueChange={trocarAba}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="agencia">Agência</TabsTrigger>
            <TabsTrigger value="funil">Funil de vendas</TabsTrigger>
            <TabsTrigger value="quadro">Quadro dos clientes</TabsTrigger>
            <TabsTrigger value="agenda">Agenda</TabsTrigger>
            <TabsTrigger value="campos">Campos</TabsTrigger>
          </TabsList>

          <TabsContent value="agencia" className="mt-4">
            <FichaDaAgencia />
          </TabsContent>

          <TabsContent value="funil" className="mt-4">
            <ConfigFunil />
          </TabsContent>

          <TabsContent value="quadro" className="mt-4 space-y-3">
            {calendars.length === 0 ? (
              <EmptyState
                title="Nenhum calendário ainda"
                description="Crie um cliente e o calendário dele para configurar as colunas do quadro."
              />
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Label htmlFor="cfg-cal" className="text-xs text-muted-foreground">
                    Calendário
                  </Label>
                  <Select value={calendarId} onValueChange={setCalendarId}>
                    <SelectTrigger id="cfg-cal" className="w-[22rem] max-w-full">
                      <SelectValue placeholder="Escolha o calendário" />
                    </SelectTrigger>
                    <SelectContent>
                      {calendars.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {nomeDoCliente(c.clientId)} · {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {calendarId && (
                  <div className="grid gap-3 lg:grid-cols-2">
                    <StagesPanel calendarId={calendarId} />
                    <AutomationPanel calendarId={calendarId} />
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="agenda" className="mt-4">
            <div className="grid gap-3 lg:grid-cols-2">
              <MarkedDatesPanel month={new Date().toISOString().slice(0, 7)} />
              <BookingSettings />
            </div>
          </TabsContent>

          <TabsContent value="campos" className="mt-4">
            <CamposPersonalizados />
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
