// backend/src/fc-batch01/activities/kinds/index.ts
//
// Registry of plug-in activity kinds. To add a kind: write
// `<name>.kind.ts` implementing KindHandler, add its definition type to
// PluginDefinition and register the handler below.

import type { KindDefinitionBase, KindHandler } from './kind-handler';
import { mindMeterKind, type MindMeterDefinition } from './mind-meter.kind';
import { humanClassifierKind, type HumanClassifierDefinition } from './human-classifier.kind';
import { experimentBuilderKind, type ExperimentBuilderDefinition } from './experiment-builder.kind';

export type PluginDefinition = MindMeterDefinition | HumanClassifierDefinition | ExperimentBuilderDefinition;
export type PluginKind = PluginDefinition['kind'];

const HANDLERS: Record<PluginKind, KindHandler<KindDefinitionBase>> = {
  'mind-meter': mindMeterKind as unknown as KindHandler<KindDefinitionBase>,
  'human-classifier': humanClassifierKind as unknown as KindHandler<KindDefinitionBase>,
  'experiment-builder': experimentBuilderKind as unknown as KindHandler<KindDefinitionBase>,
};

export function isPluginDefinition(def: { kind: string }): def is PluginDefinition {
  return def.kind in HANDLERS;
}

export function kindHandler(kind: string): KindHandler<KindDefinitionBase> | undefined {
  return (HANDLERS as Record<string, KindHandler<KindDefinitionBase>>)[kind];
}

export type { KindHandler, KindDefinitionBase } from './kind-handler';
export type { MindMeterDefinition, MindMeterData } from './mind-meter.kind';
export type { HumanClassifierDefinition, HumanClassifierData } from './human-classifier.kind';
export type { ExperimentBuilderDefinition, ExperimentBuilderData, ExperimentDataset } from './experiment-builder.kind';
