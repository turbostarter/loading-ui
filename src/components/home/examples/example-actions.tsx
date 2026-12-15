"use client";

import { CopyButton } from "@/components/common/copy-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Terminal } from "lucide-react";
import { track } from "@/lib/analytics/client";
import { Icons } from "@/components/common/icons";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Button } from "@/components/ui/button";
import { Check, Copy, X } from "lucide-react";
import * as React from "react";

async function fetchRegistrySource(name: string) {
  const response = await fetch(`/r/${name}.json`);
  if (!response.ok) {
    throw new Error(`Failed to fetch registry item: ${name}`);
  }

  const data = (await response.json()) as {
    files?: Array<{ content?: string }>;
  };

  return data.files?.[0]?.content ?? "";
}

export const CopyComponent = ({ name }: { name: string }) => {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const [hasFailed, setHasFailed] = React.useState(false);

  const copyComponent = async () => {
    try {
      const content = await fetchRegistrySource(name);
      if (await copyToClipboard(content)) {
        track("component_source_copied", { name });
        return;
      }
    } catch {
      // Network failures (offline, blocked requests) are expected here;
      // show them in the button instead of leaking an unhandled rejection.
    }

    setHasFailed(true);
    setTimeout(() => setHasFailed(false), 2000);
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="secondary"
            size="icon"
            className="bg-secondary static size-9"
            aria-label="Copy component"
            onClick={() => void copyComponent()}
          >
            <span className="sr-only">Copy component</span>
            {hasFailed ? <X /> : isCopied ? <Check /> : <Copy />}
          </Button>
        }
      />
      <TooltipContent sideOffset={8}>
        {hasFailed ? "Couldn't copy component" : "Copy component"}
      </TooltipContent>
    </Tooltip>
  );
};

export const CopyCLICommand = ({
  name,
  command,
}: {
  name: string;
  command: string;
}) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <CopyButton
            variant="secondary"
            size="icon"
            value={command}
            className="bg-secondary static size-9"
            icon={<Terminal />}
            onClick={() => track("cli_command_copied", { name })}
          />
        }
      />
      <TooltipContent sideOffset={8}>Copy CLI command</TooltipContent>
    </Tooltip>
  );
};

export const OpenInV0 = ({ name, href }: { name: string; href: string }) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="static"
            aria-label={`Open ${name} in v0`}
            onClick={() => {
              track("open_in_v0", { name });
              window.open(href, "_blank", "noopener,noreferrer");
            }}
          >
            <Icons.v0 className="size-4" />
          </Button>
        }
      />
      <TooltipContent sideOffset={8}>Open in v0</TooltipContent>
    </Tooltip>
  );
};
