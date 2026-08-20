export type Host = {
  id: string;
  username: string;
};

export type Room = {
  id: string;
  name: string;
  isPrivate: boolean;
  players: string[];
  host: Host;
};

class RoomStore {
  private readonly rooms = new Map<string, Room>();

  public create({ name, isPrivate, host }: { name: string; isPrivate: boolean; host: Host }): Room {
    const room: Room = {
      id: crypto.randomUUID(),
      name,
      isPrivate,
      players: [],
      host
    };
    this.rooms.set(room.id, room);

    return room;
  }

  public listPublic(): Room[] {
    return Array.from(this.rooms.values()).filter((room) => !room.isPrivate);
  }
}

export const roomStore = new RoomStore();
