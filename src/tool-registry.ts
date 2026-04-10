export interface ToolDef {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const TOOLS: ToolDef[] = [
  // ── World / System Info ──
  {
    name: "get-world-info",
    description:
      "Get world metadata: title, system, Foundry version, document counts, and compendium listing.",
    inputSchema: { type: "object", properties: {} },
  },

  // ── Actors ──
  {
    name: "get-actors",
    description: "List all actors in the world (id, name, type, img).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get-actor",
    description:
      "Get full details of a single actor including system data (stats, HP, etc.) and inventory items.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
      },
      required: ["actorId"],
    },
  },
  {
    name: "create-actor",
    description: "Create a new actor in the world.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Actor name" },
        type: {
          type: "string",
          description: "Actor type (e.g. 'character', 'npc')",
        },
        folder: { type: "string", description: "Folder ID to place the actor in" },
        img: { type: "string", description: "Image path for the actor" },
        system: {
          type: "object",
          description: "System-specific data (e.g. ability scores, HP)",
        },
      },
      required: ["name", "type"],
    },
  },
  {
    name: "create-actor-from-compendium",
    description: "Create an actor by importing from a compendium pack.",
    inputSchema: {
      type: "object",
      properties: {
        packId: {
          type: "string",
          description: "Compendium pack ID (e.g. 'dnd5e.monsters')",
        },
        actorId: {
          type: "string",
          description: "Document ID within the compendium",
        },
        name: { type: "string", description: "Override name for the new actor" },
        folder: { type: "string", description: "Folder ID to place the actor in" },
      },
      required: ["packId", "actorId"],
    },
  },
  {
    name: "update-actor",
    description: "Update an existing actor's properties.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        name: { type: "string", description: "New name" },
        img: { type: "string", description: "New image path" },
        folder: { type: "string", description: "New folder ID" },
        system: {
          type: "object",
          description:
            "System-specific data updates (e.g. { abilities: { str: { value: 18 } } })",
        },
      },
      required: ["actorId"],
    },
  },
  {
    name: "delete-actor",
    description: "Delete an actor from the world.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID to delete" },
      },
      required: ["actorId"],
    },
  },

  // ── Actor Items ──
  {
    name: "get-actor-items",
    description:
      "List items in an actor's inventory. Can filter by type, equipped status, or whether items have activities.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        type: {
          type: "string",
          description: "Filter by item type (e.g. 'weapon', 'spell', 'feat')",
        },
        equipped: {
          type: "boolean",
          description: "Filter by equipped status",
        },
        hasActivities: {
          type: "boolean",
          description: "Filter by whether items have activities (usable actions)",
        },
      },
      required: ["actorId"],
    },
  },
  {
    name: "add-item-to-actor",
    description: "Create a new item directly on an actor.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        name: { type: "string", description: "Item name" },
        type: {
          type: "string",
          description: "Item type (e.g. 'weapon', 'equipment', 'spell')",
        },
        img: { type: "string", description: "Image path" },
        system: {
          type: "object",
          description: "System-specific item data",
        },
      },
      required: ["actorId", "name", "type"],
    },
  },
  {
    name: "add-item-from-compendium",
    description: "Add an item from a compendium pack to an actor's inventory.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        packId: {
          type: "string",
          description: "Compendium pack ID (must be an Item-type pack)",
        },
        itemId: {
          type: "string",
          description: "Document ID within the compendium",
        },
        name: { type: "string", description: "Override name" },
        quantity: { type: "number", description: "Quantity to set" },
      },
      required: ["actorId", "packId", "itemId"],
    },
  },
  {
    name: "update-actor-item",
    description: "Update an item in an actor's inventory.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        itemId: { type: "string", description: "Item document ID on the actor" },
        name: { type: "string", description: "New name" },
        img: { type: "string", description: "New image path" },
        system: {
          type: "object",
          description:
            "System-specific updates (keys are dot-paths into system data)",
        },
      },
      required: ["actorId", "itemId"],
    },
  },
  {
    name: "delete-actor-item",
    description: "Remove an item from an actor's inventory.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        itemId: { type: "string", description: "Item document ID to remove" },
      },
      required: ["actorId", "itemId"],
    },
  },
  {
    name: "use-item",
    description:
      "Use an item (consume charges, spell slots, etc.) without targeting. Returns roll results if applicable.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        itemId: { type: "string", description: "Item document ID" },
        activityId: {
          type: "string",
          description: "Specific activity ID on the item",
        },
        activityType: {
          type: "string",
          description:
            "Activity type to use (e.g. 'attack', 'save', 'heal', 'utility')",
        },
        consume: {
          type: "boolean",
          description: "Whether to consume resources/spell slots (default true)",
        },
        scaling: {
          type: "boolean",
          description: "Whether to apply scaling",
        },
        showInChat: {
          type: "boolean",
          description: "Show the usage in Foundry chat",
        },
      },
      required: ["actorId", "itemId"],
    },
  },
  {
    name: "activate-item",
    description:
      "Activate an item with full targeting and template placement. Supports midi-qol workflows. Returns attack/damage rolls and hit/save results.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        itemId: { type: "string", description: "Item document ID" },
        activityId: { type: "string", description: "Specific activity ID" },
        activityType: {
          type: "string",
          description: "Activity type (e.g. 'attack', 'save')",
        },
        targetTokenIds: {
          type: "array",
          items: { type: "string" },
          description: "Token IDs to target",
        },
        templatePosition: {
          type: "object",
          properties: {
            x: { type: "number" },
            y: { type: "number" },
            direction: { type: "number" },
          },
          required: ["x", "y"],
          description: "Position for measured template (AoE spells)",
        },
        spellLevel: {
          type: "number",
          description: "Spell slot level for upcasting",
        },
      },
      required: ["actorId", "itemId"],
    },
  },

  // ── Actor Effects & Statuses ──
  {
    name: "get-actor-effects",
    description:
      "List active effects on an actor, including conditions, durations, and changes.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        includeDisabled: {
          type: "boolean",
          description: "Include disabled effects (default true)",
        },
      },
      required: ["actorId"],
    },
  },
  {
    name: "toggle-actor-status",
    description:
      "Toggle a status effect (condition) on an actor (e.g. 'prone', 'poisoned', 'invisible').",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        statusId: {
          type: "string",
          description:
            "Status effect ID (e.g. 'prone', 'poisoned', 'invisible', 'concentrating')",
        },
        active: {
          type: "boolean",
          description: "Force active state instead of toggling",
        },
        overlay: {
          type: "boolean",
          description: "Show as large overlay icon on token",
        },
      },
      required: ["actorId", "statusId"],
    },
  },
  {
    name: "add-actor-effect",
    description: "Add a custom active effect to an actor.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        name: { type: "string", description: "Effect name" },
        img: { type: "string", description: "Effect icon path" },
        disabled: { type: "boolean", description: "Start disabled" },
        origin: {
          type: "string",
          description: "Origin UUID (e.g. item or actor UUID)",
        },
        statuses: {
          type: "array",
          items: { type: "string" },
          description: "Status IDs this effect represents",
        },
        changes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              key: {
                type: "string",
                description: "Data path to modify (e.g. 'system.attributes.ac.bonus')",
              },
              value: { type: "string", description: "Value to apply" },
              mode: {
                type: "number",
                description:
                  "Change mode: 0=Custom, 1=Multiply, 2=Add, 3=Downgrade, 4=Upgrade, 5=Override",
              },
            },
          },
          description: "Attribute changes the effect applies",
        },
        duration: {
          type: "object",
          properties: {
            rounds: { type: "number" },
            turns: { type: "number" },
            seconds: { type: "number" },
          },
          description: "Effect duration",
        },
      },
      required: ["actorId", "name"],
    },
  },
  {
    name: "remove-actor-effect",
    description: "Remove an active effect from an actor.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        effectId: { type: "string", description: "Effect document ID to remove" },
      },
      required: ["actorId", "effectId"],
    },
  },
  {
    name: "update-actor-effect",
    description: "Update properties of an existing active effect on an actor.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        effectId: { type: "string", description: "Effect document ID" },
        name: { type: "string", description: "New effect name" },
        img: { type: "string", description: "New icon path" },
        disabled: { type: "boolean", description: "Enable/disable the effect" },
        changes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              key: { type: "string" },
              value: { type: "string" },
              mode: { type: "number" },
            },
          },
          description: "Updated attribute changes",
        },
        duration: {
          type: "object",
          properties: {
            rounds: { type: "number" },
            turns: { type: "number" },
            seconds: { type: "number" },
          },
          description: "Updated duration",
        },
      },
      required: ["actorId", "effectId"],
    },
  },

  // ── World Items ──
  {
    name: "get-items",
    description: "List all world-level items (not actor inventory).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get-item",
    description: "Get full details of a world-level item.",
    inputSchema: {
      type: "object",
      properties: {
        itemId: { type: "string", description: "Item document ID" },
      },
      required: ["itemId"],
    },
  },

  // ── Journals ──
  {
    name: "get-journals",
    description:
      "List all journal entries with their pages (including full text content).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get-journal",
    description: "Get a single journal entry with all page content.",
    inputSchema: {
      type: "object",
      properties: {
        journalId: { type: "string", description: "Journal document ID" },
      },
      required: ["journalId"],
    },
  },
  {
    name: "create-journal",
    description:
      "Create a new journal entry, optionally with initial content.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Journal name" },
        folder: { type: "string", description: "Folder ID" },
        content: {
          type: "string",
          description: "Initial page content (HTML)",
        },
        pageType: {
          type: "string",
          description: "Page type (default 'text')",
        },
      },
      required: ["name"],
    },
  },
  {
    name: "update-journal",
    description: "Update a journal entry's name or folder.",
    inputSchema: {
      type: "object",
      properties: {
        journalId: { type: "string", description: "Journal document ID" },
        name: { type: "string", description: "New name" },
        folder: { type: "string", description: "New folder ID" },
      },
      required: ["journalId"],
    },
  },
  {
    name: "delete-journal",
    description: "Delete a journal entry.",
    inputSchema: {
      type: "object",
      properties: {
        journalId: { type: "string", description: "Journal document ID" },
      },
      required: ["journalId"],
    },
  },
  {
    name: "create-journal-page",
    description: "Add a new page to an existing journal entry.",
    inputSchema: {
      type: "object",
      properties: {
        journalId: { type: "string", description: "Journal document ID" },
        name: { type: "string", description: "Page name" },
        type: { type: "string", description: "Page type (default 'text')" },
        content: { type: "string", description: "Page content (HTML)" },
      },
      required: ["journalId", "name"],
    },
  },
  {
    name: "update-journal-page",
    description: "Update a page within a journal entry.",
    inputSchema: {
      type: "object",
      properties: {
        journalId: { type: "string", description: "Journal document ID" },
        pageId: { type: "string", description: "Page document ID" },
        name: { type: "string", description: "New page name" },
        content: { type: "string", description: "New content (HTML)" },
      },
      required: ["journalId", "pageId"],
    },
  },
  {
    name: "delete-journal-page",
    description: "Delete a page from a journal entry.",
    inputSchema: {
      type: "object",
      properties: {
        journalId: { type: "string", description: "Journal document ID" },
        pageId: { type: "string", description: "Page document ID to delete" },
      },
      required: ["journalId", "pageId"],
    },
  },

  // ── Scenes ──
  {
    name: "get-scenes-list",
    description: "List all scenes (id, name, active status, image).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get-scene",
    description:
      "Get detailed scene data including grid, tokens, walls, lights, notes, tiles, drawings, regions, and an ASCII map. Optionally include a screenshot.",
    inputSchema: {
      type: "object",
      properties: {
        sceneId: {
          type: "string",
          description: "Scene ID (defaults to active scene)",
        },
        includeScreenshot: {
          type: "boolean",
          description: "Include a webp screenshot of the scene canvas",
        },
      },
    },
  },
  {
    name: "get-scene-tokens",
    description: "Get all tokens on a scene with their positions, HP, AC, and conditions.",
    inputSchema: {
      type: "object",
      properties: {
        sceneId: {
          type: "string",
          description: "Scene ID (defaults to active scene)",
        },
      },
    },
  },
  {
    name: "activate-scene",
    description: "Activate (switch to) a scene for all players.",
    inputSchema: {
      type: "object",
      properties: {
        sceneId: { type: "string", description: "Scene ID to activate" },
      },
      required: ["sceneId"],
    },
  },
  {
    name: "capture-scene",
    description:
      "Capture a screenshot of the current scene canvas with grid overlay. Returns base64 webp image.",
    inputSchema: { type: "object", properties: {} },
  },

  // ── Tokens ──
  {
    name: "create-token",
    description: "Place a new token on a scene.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor ID for the token" },
        x: { type: "number", description: "X pixel position" },
        y: { type: "number", description: "Y pixel position" },
        sceneId: {
          type: "string",
          description: "Scene ID (defaults to active scene)",
        },
        hidden: { type: "boolean", description: "Place token as hidden" },
        elevation: { type: "number", description: "Token elevation" },
        rotation: { type: "number", description: "Token rotation in degrees" },
        scale: { type: "number", description: "Token scale multiplier" },
      },
      required: ["actorId", "x", "y"],
    },
  },
  {
    name: "delete-token",
    description: "Remove a token from a scene.",
    inputSchema: {
      type: "object",
      properties: {
        tokenId: { type: "string", description: "Token document ID" },
        sceneId: {
          type: "string",
          description: "Scene ID (defaults to active scene)",
        },
      },
      required: ["tokenId"],
    },
  },
  {
    name: "move-token",
    description:
      "Move a token to a new position. Automatically pathfinds around walls if direct path is blocked.",
    inputSchema: {
      type: "object",
      properties: {
        tokenId: { type: "string", description: "Token document ID" },
        x: { type: "number", description: "Target X pixel position" },
        y: { type: "number", description: "Target Y pixel position" },
        sceneId: {
          type: "string",
          description: "Scene ID (defaults to active scene)",
        },
        elevation: { type: "number", description: "New elevation" },
        rotation: { type: "number", description: "New rotation in degrees" },
        animate: {
          type: "boolean",
          description: "Animate the movement (default true)",
        },
      },
      required: ["tokenId", "x", "y"],
    },
  },
  {
    name: "update-token",
    description: "Update token properties (visibility, name, disposition, etc.).",
    inputSchema: {
      type: "object",
      properties: {
        tokenId: { type: "string", description: "Token document ID" },
        sceneId: {
          type: "string",
          description: "Scene ID (defaults to active scene)",
        },
        hidden: { type: "boolean", description: "Token visibility" },
        elevation: { type: "number", description: "Token elevation" },
        rotation: { type: "number", description: "Rotation in degrees" },
        scale: { type: "number", description: "Scale multiplier" },
        name: { type: "string", description: "Token display name" },
        displayName: {
          type: "number",
          description:
            "Name display mode: 0=None, 10=Control, 20=Owner Hover, 30=Hover, 40=Owner, 50=Always",
        },
        disposition: {
          type: "number",
          description: "Token disposition: -1=Hostile, 0=Neutral, 1=Friendly",
        },
        lockRotation: { type: "boolean", description: "Lock rotation" },
      },
      required: ["tokenId"],
    },
  },

  // ── Combat ──
  {
    name: "get-combat-state",
    description:
      "Get the current combat state: round, turn, all combatants with initiative and status.",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
    },
  },
  {
    name: "get-combat-turn-context",
    description:
      "Get rich context for the current combat turn: current combatant info, nearby tokens with distances/line-of-sight, and an ASCII tactical map.",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
    },
  },
  {
    name: "create-combat",
    description: "Create a new combat encounter.",
    inputSchema: {
      type: "object",
      properties: {
        sceneId: {
          type: "string",
          description: "Scene ID (defaults to active scene)",
        },
        activate: {
          type: "boolean",
          description: "Activate the combat immediately",
        },
      },
    },
  },
  {
    name: "add-combatant",
    description: "Add a combatant to a combat encounter.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor ID to add" },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
        tokenId: { type: "string", description: "Associated token ID" },
        initiative: {
          type: "number",
          description: "Pre-set initiative value",
        },
        hidden: { type: "boolean", description: "Add as hidden combatant" },
      },
      required: ["actorId"],
    },
  },
  {
    name: "remove-combatant",
    description: "Remove a combatant from combat.",
    inputSchema: {
      type: "object",
      properties: {
        combatantId: { type: "string", description: "Combatant ID to remove" },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
      required: ["combatantId"],
    },
  },
  {
    name: "start-combat",
    description: "Start a combat encounter (begin round 1).",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
    },
  },
  {
    name: "end-combat",
    description: "End and delete a combat encounter.",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
    },
  },
  {
    name: "delete-combat",
    description: "Delete a combat encounter without the end-combat flow.",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
    },
  },
  {
    name: "next-turn",
    description: "Advance to the next turn in combat.",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
    },
  },
  {
    name: "previous-turn",
    description: "Go back to the previous turn in combat.",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
    },
  },
  {
    name: "set-turn",
    description: "Set the current turn to a specific combatant.",
    inputSchema: {
      type: "object",
      properties: {
        combatantId: {
          type: "string",
          description: "Combatant ID to set as current turn",
        },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
      required: ["combatantId"],
    },
  },
  {
    name: "roll-initiative",
    description: "Roll initiative for specific combatants.",
    inputSchema: {
      type: "object",
      properties: {
        combatantIds: {
          type: "array",
          items: { type: "string" },
          description: "Combatant IDs to roll initiative for",
        },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
        formula: {
          type: "string",
          description: "Custom initiative formula (e.g. '1d20+5')",
        },
      },
      required: ["combatantIds"],
    },
  },
  {
    name: "set-initiative",
    description: "Manually set a combatant's initiative value.",
    inputSchema: {
      type: "object",
      properties: {
        combatantId: { type: "string", description: "Combatant ID" },
        initiative: { type: "number", description: "Initiative value to set" },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
      required: ["combatantId", "initiative"],
    },
  },
  {
    name: "roll-all-initiative",
    description: "Roll initiative for all combatants (or NPCs only).",
    inputSchema: {
      type: "object",
      properties: {
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
        formula: { type: "string", description: "Custom initiative formula" },
        npcsOnly: {
          type: "boolean",
          description: "Only roll for NPC combatants",
        },
      },
    },
  },
  {
    name: "update-combatant",
    description: "Update a combatant's properties (initiative, defeated, hidden).",
    inputSchema: {
      type: "object",
      properties: {
        combatantId: { type: "string", description: "Combatant ID" },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
        initiative: { type: "number", description: "New initiative value" },
        defeated: { type: "boolean", description: "Mark as defeated" },
        hidden: { type: "boolean", description: "Toggle visibility" },
      },
      required: ["combatantId"],
    },
  },
  {
    name: "set-combatant-defeated",
    description: "Mark a combatant as defeated or not.",
    inputSchema: {
      type: "object",
      properties: {
        combatantId: { type: "string", description: "Combatant ID" },
        defeated: { type: "boolean", description: "Defeated state" },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
      required: ["combatantId", "defeated"],
    },
  },
  {
    name: "toggle-combatant-visibility",
    description: "Toggle a combatant's hidden status.",
    inputSchema: {
      type: "object",
      properties: {
        combatantId: { type: "string", description: "Combatant ID" },
        combatId: {
          type: "string",
          description: "Combat ID (defaults to active combat)",
        },
      },
      required: ["combatantId"],
    },
  },

  // ── Dice Rolling ──
  {
    name: "roll-dice",
    description:
      "Roll dice using a formula (e.g. '2d6+3', '1d20', '4d6kh3'). Returns total, individual results, and critical/fumble status for d20 rolls.",
    inputSchema: {
      type: "object",
      properties: {
        formula: {
          type: "string",
          description: "Dice formula (e.g. '2d6+3', '1d20+5', '4d6kh3')",
        },
        showInChat: {
          type: "boolean",
          description: "Show roll result in Foundry chat",
        },
        flavor: {
          type: "string",
          description: "Flavor text displayed with the roll",
        },
      },
      required: ["formula"],
    },
  },
  {
    name: "roll-skill",
    description:
      "Roll a skill check for an actor. Skill keys: acr, ani, arc, ath, dec, his, ins, itm, inv, med, nat, prc, prf, per, rel, slt, ste, sur.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        skill: {
          type: "string",
          description:
            "Skill key: acr(Acrobatics), ani(Animal Handling), arc(Arcana), ath(Athletics), dec(Deception), his(History), ins(Insight), itm(Intimidation), inv(Investigation), med(Medicine), nat(Nature), prc(Perception), prf(Performance), per(Persuasion), rel(Religion), slt(Sleight of Hand), ste(Stealth), sur(Survival)",
        },
        showInChat: { type: "boolean", description: "Show in Foundry chat" },
      },
      required: ["actorId", "skill"],
    },
  },
  {
    name: "roll-ability",
    description:
      "Roll an ability check for an actor. Ability keys: str, dex, con, int, wis, cha.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        ability: {
          type: "string",
          description: "Ability key: str, dex, con, int, wis, cha",
        },
        showInChat: { type: "boolean", description: "Show in Foundry chat" },
      },
      required: ["actorId", "ability"],
    },
  },
  {
    name: "roll-save",
    description:
      "Roll a saving throw for an actor. Ability keys: str, dex, con, int, wis, cha.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        ability: {
          type: "string",
          description: "Ability key: str, dex, con, int, wis, cha",
        },
        showInChat: { type: "boolean", description: "Show in Foundry chat" },
      },
      required: ["actorId", "ability"],
    },
  },
  {
    name: "roll-attack",
    description:
      "Roll an attack with a weapon or spell. Requires an item with an attack activity.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        itemId: {
          type: "string",
          description: "Weapon/spell item ID on the actor",
        },
        showInChat: { type: "boolean", description: "Show in Foundry chat" },
        advantage: { type: "boolean", description: "Roll with advantage" },
        disadvantage: { type: "boolean", description: "Roll with disadvantage" },
      },
      required: ["actorId", "itemId"],
    },
  },
  {
    name: "roll-damage",
    description:
      "Roll damage for a weapon or spell. Requires an item with an attack activity.",
    inputSchema: {
      type: "object",
      properties: {
        actorId: { type: "string", description: "Actor document ID" },
        itemId: {
          type: "string",
          description: "Weapon/spell item ID on the actor",
        },
        showInChat: { type: "boolean", description: "Show in Foundry chat" },
        critical: { type: "boolean", description: "Roll as critical hit" },
      },
      required: ["actorId", "itemId"],
    },
  },

  // ── Chat ──
  {
    name: "send-chat-message",
    description:
      "Send a message to the Foundry VTT chat. Supports in-character (IC), out-of-character (OOC), and emote styles.",
    inputSchema: {
      type: "object",
      properties: {
        content: {
          type: "string",
          description: "Message content (supports HTML)",
        },
        actorId: {
          type: "string",
          description: "Actor ID to speak as (sets speaker)",
        },
        speaker: {
          type: "string",
          description: "Custom speaker name/alias",
        },
        flavor: { type: "string", description: "Flavor text" },
        whisperTo: {
          type: "array",
          items: { type: "string" },
          description: "User IDs to whisper to",
        },
        type: {
          type: "string",
          enum: ["ic", "ooc", "emote"],
          description: "Message style: ic (in-character), ooc (out-of-character), emote",
        },
      },
      required: ["content"],
    },
  },

  // ── Compendiums ──
  {
    name: "get-compendiums",
    description:
      "List all compendium packs with metadata (label, type, system, document count).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get-compendium",
    description:
      "Get the full contents of a compendium pack (all documents with their data).",
    inputSchema: {
      type: "object",
      properties: {
        packId: {
          type: "string",
          description:
            "Compendium pack ID (e.g. 'dnd5e.monsters', 'dnd5e.spells')",
        },
      },
      required: ["packId"],
    },
  },

  // ── Roll Tables ──
  {
    name: "list-roll-tables",
    description: "List all roll tables with summary info.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get-roll-table",
    description: "Get full details of a roll table including all results.",
    inputSchema: {
      type: "object",
      properties: {
        tableId: { type: "string", description: "Roll table document ID" },
      },
      required: ["tableId"],
    },
  },
  {
    name: "roll-on-table",
    description: "Roll on a roll table and get the result.",
    inputSchema: {
      type: "object",
      properties: {
        tableId: { type: "string", description: "Roll table document ID" },
        displayChat: {
          type: "boolean",
          description: "Show result in Foundry chat (default true)",
        },
      },
      required: ["tableId"],
    },
  },
  {
    name: "reset-table",
    description:
      "Reset a roll table, marking all results as undrawn (for tables without replacement).",
    inputSchema: {
      type: "object",
      properties: {
        tableId: { type: "string", description: "Roll table document ID" },
      },
      required: ["tableId"],
    },
  },
  {
    name: "create-roll-table",
    description: "Create a new roll table with optional results.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Table name" },
        formula: {
          type: "string",
          description: "Roll formula (default '1d20')",
        },
        replacement: {
          type: "boolean",
          description: "Allow replacement/rerolling drawn results (default true)",
        },
        displayRoll: {
          type: "boolean",
          description: "Display the roll in chat (default true)",
        },
        description: { type: "string", description: "Table description" },
        img: { type: "string", description: "Table image path" },
        folder: { type: "string", description: "Folder ID" },
        results: {
          type: "array",
          items: {
            type: "object",
            properties: {
              type: {
                type: "number",
                description: "Result type: 0=Text, 1=Document",
              },
              text: { type: "string", description: "Result text" },
              range: {
                type: "array",
                items: { type: "number" },
                description: "Range [low, high] (e.g. [1, 5])",
              },
              weight: { type: "number", description: "Result weight (default 1)" },
              img: { type: "string", description: "Result image" },
              documentCollection: {
                type: "string",
                description: "Collection for document results",
              },
              documentId: {
                type: "string",
                description: "Document ID for document results",
              },
            },
            required: ["text", "range"],
          },
          description: "Table results",
        },
      },
      required: ["name"],
    },
  },
  {
    name: "update-roll-table",
    description: "Update a roll table's properties.",
    inputSchema: {
      type: "object",
      properties: {
        tableId: { type: "string", description: "Roll table document ID" },
        name: { type: "string", description: "New name" },
        formula: { type: "string", description: "New roll formula" },
        replacement: { type: "boolean", description: "Allow replacement" },
        displayRoll: { type: "boolean", description: "Display roll in chat" },
        description: { type: "string", description: "New description" },
        img: { type: "string", description: "New image path" },
      },
      required: ["tableId"],
    },
  },
  {
    name: "delete-roll-table",
    description: "Delete a roll table.",
    inputSchema: {
      type: "object",
      properties: {
        tableId: { type: "string", description: "Roll table document ID" },
      },
      required: ["tableId"],
    },
  },
];
