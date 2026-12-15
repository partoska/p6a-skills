# Reviewing event photos

Resolve the event with `event-query` and check its audience and moderation setting. Use `photo-list` to narrow the candidates. For a content decision, inspect only previews you can actually see. A gallery open on the user's screen can leave you with just identifiers and timestamps. In that case, ask them to share the relevant images in the conversation. For an explicit instruction about a particular item, you can carry out the requested change using its identifier.

## Moderate the pending queue

1. Agree on the host's criteria. For a company party these might include keeping readable badges and private screens out of the gallery. For a wedding the host might want to hold identifiable pictures of children for a family member to review. Blur or repetition alone matters only if the host includes it in the rules.
2. In a moderated event, list items in `uploaded-asc` order and select those whose `isApproved` field is false. Review one to five visible photos at a time. Record the identifier, decision and a short reason for each.
3. Use `photo-approve` on each clear pass. It publishes immediately to the event's audience, which includes signed-out visitors with the invitation if the event is public. Leave ambiguous items and inaccessible previews pending. A video still supports a judgment about that frame only.
4. Report how many you inspected, how many were approved and what still needs the host. Distinguish items you inspected and flagged from ones you could not see. Open `photo-gallery-app` on the first flagged item if the host wants to look.

If a moderator requests a hold on a previously approved item, set `approved` to false for that item and check the returned approval state. The file remains available to its author and moderators. Unmoderated events show uploads immediately and do not support this hold. If the service refuses a moderation change, stop and tell the host which items were affected.

## Check privacy before widening the audience

Review the items that would become visible. In a moderated gallery these are the approved items. In an unmoderated gallery include all uploads. Look for readable tickets, badges, message screens, private addresses and other details the host flagged. Identify a concern by photo and category, for example “a readable badge beside the cake.” Avoid transcribing personal details. Give the organizer the findings and any gaps before changing the audience. Ask which approved items they want held. Pending items in a moderated public event will become public if approved later.

## Choose favorites or find a moment

For favorites, start with `favorites-dsc` to find candidates. Compare the strongest frame from each burst, then look for variety across people, scenes and parts of the event. Use the user's requested count. Each `photo-favorite` changes the signed-in user's own selection. Preserve existing favorites unless the user asks to remove one.

For a moment such as the first dance, use `taken-asc` and inspect a few photos around the supplied time. Widen the window if camera clocks disagree, then check neighboring frames once you see a match. Describe visible clues such as clothing, setting or activity. Open the gallery on the best match and identify which part of the event you searched if you could not find it.
