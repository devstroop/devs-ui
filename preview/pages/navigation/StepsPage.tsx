import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  Stack,
  Steps,
  Switch,
  Text,
  type StepsRef,
  type StepsTransition,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const TRANSITIONS: StepsTransition[] = ["none", "fade", "slide"];

export function StepsPage({ onAction }: { onAction: (msg: string) => void }) {
  const customRef = useRef<StepsRef>(null);
  const [transition, setTransition] = useState<StepsTransition>("slide");
  const [stepValid, setStepValid] = useState(false);
  const [bordered, setBordered] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Navigation", icon: "alt_route" },
            { label: "Steps", icon: "checklist" },
          ]}
        />
        <Text as="h1" variant="h2">
          Steps
        </Text>
      </Stack>

      <DemoSection title="Transitions, Icons & Per-Step Labels">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={6}>
            {TRANSITIONS.map((t) => (
              <Button
                key={t}
                size="sm"
                variant={transition === t ? "filled" : "outlined"}
                severity={transition === t ? "primary" : undefined}
                onClick={() => setTransition(t)}
              >
                {t}
              </Button>
            ))}
          </Stack>
          <Steps
            transition={transition}
            transitionDuration={250}
            onFinish={() => onAction("Steps finished")}
            steps={[
              {
                id: "s1",
                label: "Create Tunnel",
                description: "Name & tenant",
                icon: "dns",
                nextLabel: "Configure Route",
                content: "Step 1: Choose tunnel name and target tenant.",
              },
              {
                id: "s2",
                label: "Configure Route",
                description: "Hostname & service",
                icon: "alt_route",
                prevLabel: "Back to Tunnel",
                nextLabel: "Review & Deploy",
                content: "Step 2: Map public hostname to local origin.",
              },
              {
                id: "s3",
                label: "Deploy",
                description: "Push snapshot",
                icon: "rocket_launch",
                content: "Step 3: Review and push EdgeSnapshot.",
              },
            ]}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="CanChange Validation Guard">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8} align="center">
            <Button
              size="sm"
              variant={stepValid ? "filled" : "outlined"}
              severity={stepValid ? "primary" : undefined}
              onClick={() => setStepValid((v) => !v)}
            >
              {stepValid ? "Step 1 Valid" : "Step 1 Incomplete"}
            </Button>
            <Text variant="body2" muted>
              Advancing past Step 1 is blocked until marked valid.
            </Text>
          </Stack>
          <Steps
            canChange={async (nextIdx, currentIdx) => {
              if (currentIdx === 0 && nextIdx > 0 && !stepValid) {
                onAction("Blocked: complete Step 1 first");
                return false;
              }
              return true;
            }}
            steps={[
              { id: "v1", label: "Details", content: "Complete required details before continuing." },
              { id: "v2", label: "Confirm", content: "All checks passed." },
            ]}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Imperative Ref (Custom Controls)">
        <Stack gap={12}>
          <Steps
            ref={customRef}
            showControls={false}
            transition="fade"
            steps={[
              { id: "c1", label: "Plan", content: "Define deployment plan." },
              { id: "c2", label: "Verify", content: "Run pre-flight checks." },
              { id: "c3", label: "Launch", content: "Promote to production." },
            ]}
          />
          <Stack orientation="horizontal" gap={8}>
            <Button onClick={() => void customRef.current?.prevStep()}>Custom Prev</Button>
            <Button
              variant="filled"
              severity="primary"
              onClick={() => void customRef.current?.nextStep()}
            >
              Custom Next
            </Button>
          </Stack>
        </Stack>
      </DemoSection>

      <DemoSection title="Frameless in Card vs Bordered">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={12} align="center">
            <Switch checked={bordered} onChange={setBordered} label="Bordered panel" />
            <Text variant="body2" muted>
              Steps panels are frameless by default so they compose cleanly inside Card.
            </Text>
          </Stack>
          <Card>
            <Steps
              bordered={bordered}
              steps={[
                { id: "b1", label: "Company", content: "Select company and financial year." },
                { id: "b2", label: "Voucher", content: "Choose voucher series and tax mode." },
                { id: "b3", label: "Finish", content: "Confirm configuration and save." },
              ]}
            />
          </Card>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
