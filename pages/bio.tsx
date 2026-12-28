import {
  Button,
  Cell,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  Icon,
  Input,
  Joined,
  Select,
  Stack,
} from "@auspices/iris";
import { useRouter } from "next/router";
import { ChangeEvent, FC, Fragment, useEffect, useMemo, useState } from "react";

import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { CvPageQueryDocument, useCvPageQuery } from "../generated/graphql";
import {
  BIO_LENGTH_PRESETS,
  BioEntry,
  BioLength,
  BioMode,
  BioOptions,
  BioSentence,
  formatExhibitionLabel,
  generateBio,
  getGroupExhibitions,
  toHtml,
  toMarkdown,
  toPlainText,
} from "../lib/bio";
import { buildGetStaticProps, withUrql } from "../lib/urql";
import Link from "next/link";

type QueryValue = string | string[] | undefined;

type ResolvedBioOptions = Required<
  Pick<BioOptions, "length" | "mode" | "seed" | "soloCount" | "groupCount">
> &
  Pick<
    BioOptions,
    "practiceSeed" | "soloSeed" | "groupSeed" | "closingSeed" | "groupSelection"
  >;

type CopyFormat = "plain" | "markdown" | "html";

const DEFAULT_LENGTH: BioLength = "long";
const DEFAULT_MODE: BioMode = "recent";
const DEFAULT_SEED = 1985;

const LENGTH_OPTIONS: { label: string; value: BioLength }[] = [
  { label: "Short", value: "short" },
  { label: "Medium", value: "medium" },
  { label: "Long", value: "long" },
];

const MODE_OPTIONS: { label: string; value: BioMode }[] = [
  { label: "Most recent", value: "recent" },
  { label: "Random", value: "random" },
];

const FORMAT_OPTIONS: { label: string; value: CopyFormat }[] = [
  { label: "Plain text", value: "plain" },
  { label: "Markdown", value: "markdown" },
  { label: "HTML", value: "html" },
];

const SECTION_SEED_PARAMS = {
  practice: "ps",
  solo: "ss",
  group: "gs",
  closing: "cs",
} as const;

type RerollableKey = keyof typeof SECTION_SEED_PARAMS;

const SECTION_SEED_KEYS: Record<
  RerollableKey,
  "practiceSeed" | "soloSeed" | "groupSeed" | "closingSeed"
> = {
  practice: "practiceSeed",
  solo: "soloSeed",
  group: "groupSeed",
  closing: "closingSeed",
};

const isRerollable = (key: BioSentence["key"]): key is RerollableKey => {
  return key in SECTION_SEED_PARAMS;
};

const randomSeed = () => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER);

const first = (value: QueryValue) => {
  return Array.isArray(value) ? value[0] : value;
};

const parseLength = (value: QueryValue): BioLength => {
  const normalized = first(value);

  if (
    normalized === "short" ||
    normalized === "medium" ||
    normalized === "long"
  ) {
    return normalized;
  }

  return DEFAULT_LENGTH;
};

const parseMode = (value: QueryValue): BioMode => {
  return first(value) === "random" ? "random" : DEFAULT_MODE;
};

const parseNumber = (value: QueryValue, fallback: number, max = 10) => {
  const parsed = Number.parseInt(first(value) ?? "", 10);

  if (!Number.isFinite(parsed)) return fallback;

  return Math.max(0, Math.min(max, parsed));
};

const parseOptionalSeed = (value: QueryValue): number | undefined => {
  const parsed = Number.parseInt(first(value) ?? "", 10);

  if (!Number.isFinite(parsed)) return undefined;

  return Math.max(0, parsed);
};

const parseIndices = (value: QueryValue): number[] | undefined => {
  const raw = first(value);

  if (raw === undefined) return undefined;

  const indices = raw
    .split(",")
    .map((part) => Number.parseInt(part, 10))
    .filter((index) => Number.isFinite(index) && index >= 0);

  return [...new Set(indices)];
};

const parseOptions = (
  query: Record<string, QueryValue>,
): ResolvedBioOptions => {
  const length = parseLength(query.length);
  const preset = BIO_LENGTH_PRESETS[length];

  return {
    length,
    mode: parseMode(query.mode),
    seed: parseNumber(query.seed, DEFAULT_SEED, Number.MAX_SAFE_INTEGER),
    soloCount: parseNumber(query.solo, preset.soloCount),
    groupCount: parseNumber(query.group, preset.groupCount),
    practiceSeed: parseOptionalSeed(query.ps),
    soloSeed: parseOptionalSeed(query.ss),
    groupSeed: parseOptionalSeed(query.gs),
    closingSeed: parseOptionalSeed(query.cs),
    groupSelection: parseIndices(query.gx),
  };
};

const toQuery = (options: ResolvedBioOptions) => {
  const query: Record<string, string> = {
    length: options.length,
    mode: options.mode,
    seed: String(options.seed),
    solo: String(options.soloCount),
    group: String(options.groupCount),
  };

  (Object.keys(SECTION_SEED_PARAMS) as RerollableKey[]).forEach((key) => {
    const value = options[SECTION_SEED_KEYS[key]];

    if (value !== undefined) {
      query[SECTION_SEED_PARAMS[key]] = String(value);
    }
  });

  if (options.groupSelection !== undefined) {
    query.gx = options.groupSelection.join(",");
  }

  return query;
};

type SelectControlProps<T extends string> = {
  label: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
};

const SelectControl = <T extends string>({
  label,
  options,
  value,
  onChange,
}: SelectControlProps<T>) => {
  return (
    <Joined>
      <Cell>{label}</Cell>
      <Select
        aria-label={label}
        options={options}
        value={value}
        onValueChange={(v) => {
          const option = options.find((o) => o.value === v);
          if (option) onChange(option.value);
        }}
      />
    </Joined>
  );
};

type GroupSelectControlProps = {
  entries: BioEntry[];
  selection: number[] | undefined;
  onChange: (selection: number[] | undefined) => void;
};

const GroupSelectControl: FC<GroupSelectControlProps> = ({
  entries,
  selection,
  onChange,
}) => {
  const toggle = (index: number) => {
    const current = selection ?? [];

    onChange(
      current.includes(index)
        ? current.filter((i) => i !== index)
        : [...current, index],
    );
  };

  return (
    <Joined>
      <Cell>Group shows</Cell>
      <Dialog>
        <DialogTrigger asChild>
          <Button>
            {selection ? `Manual (${selection.length})` : "Automatic"}
            <Icon name="down" />
          </Button>
        </DialogTrigger>
        <DialogContent aria-describedby={undefined} className="group-picker">
          <DialogTitle className="sr-only">Group shows</DialogTitle>
          <div className="group-list">
            <Joined direction="vertical">
              {entries.map((entry, index) => {
                const selected = selection?.includes(index) ?? false;

                return (
                  <Button
                    key={index}
                    type="button"
                    className="definition-link"
                    aria-pressed={selected}
                    onClick={() => toggle(index)}
                  >
                    {formatExhibitionLabel(entry)}
                  </Button>
                );
              })}
            </Joined>
          </div>
          <Joined equal>
            <Button
              onClick={() => onChange(undefined)}
              disabled={selection === undefined}
            >
              Automatic
            </Button>
            <DialogClose asChild>
              <Button>Done</Button>
            </DialogClose>
          </Joined>
        </DialogContent>
      </Dialog>
    </Joined>
  );
};

const Segments: FC<{ sentence: BioSentence }> = ({ sentence }) => {
  return (
    <>
      {sentence.segments.map((segment, i) =>
        segment.italic ? (
          <i key={i}>{segment.text}</i>
        ) : (
          <Fragment key={i}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
};

const BioPage = () => {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [format, setFormat] = useState<CopyFormat>("plain");
  const [{ fetching, data, error }] = useCvPageQuery();
  const options = useMemo(() => parseOptions(router.query), [router.query]);

  // Give first-time visitors a fresh bio rather than the fixed default seed.
  useEffect(() => {
    if (!router.isReady || router.query.seed !== undefined) return;

    router.replace(
      {
        pathname: router.pathname,
        query: { ...router.query, seed: String(randomSeed()) },
      },
      undefined,
      { shallow: true, scroll: false },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady]);

  useEffect(() => {
    if (!copied) return;

    const timeout = setTimeout(() => setCopied(false), 2000);

    return () => clearTimeout(timeout);
  }, [copied]);

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const bio = generateBio(data.cv, options);
  const groupExhibitions = getGroupExhibitions(data.cv);
  const wordCount = bio.text.trim().split(/\s+/).filter(Boolean).length;
  const characterCount = bio.text.length;

  const replaceOptions = (nextOptions: ResolvedBioOptions) => {
    setCopied(false);

    router.replace(
      {
        pathname: router.pathname,
        query: toQuery(nextOptions),
      },
      undefined,
      { shallow: true, scroll: false },
    );
  };

  const updateOptions = (nextOptions: Partial<ResolvedBioOptions>) => {
    replaceOptions({ ...options, ...nextOptions });
  };

  const updateLength = (length: BioLength) => {
    const preset = BIO_LENGTH_PRESETS[length];

    replaceOptions({
      ...options,
      length,
      soloCount: preset.soloCount,
      groupCount: preset.groupCount,
    });
  };

  const updateCount =
    (key: "soloCount" | "groupCount") =>
    (event: ChangeEvent<HTMLInputElement>) => {
      updateOptions({
        [key]: parseNumber(event.currentTarget.value, options[key]),
      });
    };

  const regenerate = () => {
    replaceOptions({
      ...options,
      seed: randomSeed(),
      practiceSeed: undefined,
      soloSeed: undefined,
      groupSeed: undefined,
      closingSeed: undefined,
    });
  };

  const reroll = (key: RerollableKey) => {
    const optionKey = SECTION_SEED_KEYS[key];
    const current = bio.sentences.find((sentence) => sentence.key === key);
    const currentText = current ? toPlainText([current]) : "";

    // A random seed can reproduce the current sentence; retry until the
    // section actually changes.
    for (let attempt = 0; attempt < 100; attempt++) {
      const seed = randomSeed();
      const candidate: ResolvedBioOptions = { ...options, [optionKey]: seed };
      const sentence = generateBio(data.cv, candidate).sentences.find(
        (next) => next.key === key,
      );

      if (!sentence || toPlainText([sentence]) !== currentText) {
        updateOptions({ [optionKey]: seed });
        return;
      }
    }
  };

  const copy = async () => {
    const plainText = bio.text;

    if (format === "plain") {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/plain": new Blob([plainText], { type: "text/plain" }),
            "text/html": new Blob([toHtml(bio.sentences)], {
              type: "text/html",
            }),
          }),
        ]);
      } catch {
        await navigator.clipboard.writeText(plainText);
      }
    } else {
      await navigator.clipboard.writeText(
        format === "markdown"
          ? toMarkdown(bio.sentences)
          : toHtml(bio.sentences),
      );
    }

    setCopied(true);
  };

  return (
    <>
      <Meta title="Bio" />

      <Stack className="section">
        <Joined size="small" className="fit bio-controls" direction="vertical">
          <SelectControl
            label="Length"
            options={LENGTH_OPTIONS}
            value={options.length}
            onChange={updateLength}
          />

          <SelectControl
            label="Selection"
            options={MODE_OPTIONS}
            value={options.mode}
            onChange={(mode) => updateOptions({ mode })}
          />

          <CountControl
            label="Solo exhibitions"
            value={options.soloCount}
            onChange={updateCount("soloCount")}
          />

          <CountControl
            label="Group exhibitions"
            value={options.groupCount}
            onChange={updateCount("groupCount")}
            disabled={options.groupSelection !== undefined}
          />

          <GroupSelectControl
            entries={groupExhibitions}
            selection={options.groupSelection}
            onChange={(groupSelection) => updateOptions({ groupSelection })}
          />

          <SelectControl
            label="Format"
            options={FORMAT_OPTIONS}
            value={format}
            onChange={setFormat}
          />

          <Joined direction="vertical">
            <Button type="button" onClick={regenerate}>
              Regenerate
            </Button>

            <Button type="button" onClick={copy}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </Joined>
        </Joined>

        <Stack gap="small">
          <div className="bio-text">
            {bio.sentences.map((sentence, i) => (
              <Fragment key={sentence.key}>
                {i > 0 && " "}

                {isRerollable(sentence.key) ? (
                  <span
                    className="reroll"
                    title="Click to re-roll this sentence"
                    onClick={() => reroll(sentence.key as RerollableKey)}
                  >
                    <Segments sentence={sentence} />
                  </span>
                ) : (
                  <Segments sentence={sentence} />
                )}
              </Fragment>
            ))}
          </div>
          <Link className="section-label" href={router.asPath} target="_blank">
            {wordCount} / {characterCount}
          </Link>
        </Stack>
      </Stack>
    </>
  );
};

type CountControlProps = {
  label: string;
  value: number;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
};

const CountControl: FC<CountControlProps> = ({
  label,
  value,
  onChange,
  disabled,
}) => {
  return (
    <Joined>
      <Cell>{label}</Cell>
      <Input
        aria-label={label}
        type="number"
        min={0}
        max={10}
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
    </Joined>
  );
};

BioPage.getLayout = NavigationLayout;

export default withUrql(BioPage);

export const getStaticProps = buildGetStaticProps(() => [CvPageQueryDocument]);
