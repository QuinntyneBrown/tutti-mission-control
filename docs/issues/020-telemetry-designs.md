# 020 — Design telemetry collection, monitoring and review

**Status:** Completed · **Type:** Documentation · **Journey:** J01, J02

## Goal

Extend the [feature map](../detailed-designs/README.md) for the [owner journeys](../journeys.md) and [L2 requirements](../specs/L2.md). Show how a paired machine reports jobs and how the owner reviews a run without dispatching work.

## Design

Separate authenticated ingestion, dashboard selection, historical playback and live delivery. Preserve the connector’s claim across local queueing. This change specifies the target system. It introduces no runtime or interface implementation.

## Verification

The initial feature map omitted L2-009 through L2-015. Verified all 15 statements and parents against the specification, the four sections of each of 12 current designs, relative links and embedded images. PlantUML syntax checks and rendering passed for 81 diagrams including 28 new diagrams and six historical references. The historical files remain unchanged.

The repository test command checks numbered issues and the Issues Viewer. It does not exercise the proposed application.
