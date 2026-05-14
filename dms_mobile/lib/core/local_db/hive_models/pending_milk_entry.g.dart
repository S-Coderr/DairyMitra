// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'pending_milk_entry.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class PendingMilkEntryAdapter extends TypeAdapter<PendingMilkEntry> {
  @override
  final int typeId = 0;

  @override
  PendingMilkEntry read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return PendingMilkEntry(
      farmerId: fields[0] as int,
      farmerName: fields[1] as String,
      collectionDate: fields[2] as String,
      session: fields[3] as String,
      entriesJson: fields[4] as String,
      synced: fields[5] as bool,
      createdAt: fields[6] as DateTime,
    );
  }

  @override
  void write(BinaryWriter writer, PendingMilkEntry obj) {
    writer
      ..writeByte(7)
      ..writeByte(0)
      ..write(obj.farmerId)
      ..writeByte(1)
      ..write(obj.farmerName)
      ..writeByte(2)
      ..write(obj.collectionDate)
      ..writeByte(3)
      ..write(obj.session)
      ..writeByte(4)
      ..write(obj.entriesJson)
      ..writeByte(5)
      ..write(obj.synced)
      ..writeByte(6)
      ..write(obj.createdAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is PendingMilkEntryAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
