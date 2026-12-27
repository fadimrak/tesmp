package xyz.fadimrak.siralama;

import com.google.gson.JsonObject;
import java.util.List;
import java.util.UUID;
import net.minecraft.core.component.DataComponents;
import net.minecraft.network.chat.Component;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.component.ItemLore;
import net.minecraft.world.item.component.ResolvableProfile;

/** Oyunu açmadan gerçek eşyalarla dener. derle.sh çalıştırır, jar'a girmez. */
final class Deneme {
    static ItemStack esya(net.minecraft.world.item.Item tur, String ad, String... yazi) {
        ItemStack e = new ItemStack(tur);
        e.set(DataComponents.CUSTOM_NAME, Component.literal(ad));
        e.set(DataComponents.LORE, new ItemLore(java.util.Arrays.stream(yazi).map(y -> (Component) Component.literal(y)).toList()));
        return e;
    }

    public static void main(String[] a) {
        net.minecraft.SharedConstants.tryDetectVersion();
        net.minecraft.server.Bootstrap.bootStrap();
        // Eşya özellikleri normalde dünya yüklenirken bağlanır
        net.minecraft.core.registries.BuiltInRegistries.DATA_COMPONENT_INITIALIZERS.build(net.minecraft.data.registries.VanillaRegistries.createWorldLookup()).forEach(p -> p.apply());
        UUID id = UUID.fromString("3a02518d-c693-4fc7-95b9-5e008fe072f9");
        ItemStack kafa = esya(Items.PLAYER_HEAD, "#1 fadimrak", "Kill: 5");
        kafa.set(DataComponents.PROFILE, ResolvableProfile.createResolved(new com.mojang.authlib.GameProfile(id, "fadimrak")));
        ItemStack kitap = esya(Items.BOOK, "Kill", "Sol tık: sonraki liste", "Sağ tık: önceki liste", "", "» Kill", "  Ölüm");
        JsonObject o = Siralama.oku(List.of(kafa, ItemStack.EMPTY, kitap));
        String beklenen = "{\"liste\":\"Kill\",\"esya\":[{\"yer\":0,\"ad\":\"#1 fadimrak\",\"yazi\":[\"Kill: 5\"],\"oyuncu\":\"fadimrak\",\"uuid\":\"" + id + "\"},{\"yer\":2,";
        if (!o.toString().startsWith(beklenen)) throw new AssertionError(o);
        if (Siralama.oku(List.of(kafa)) != null) throw new AssertionError("sıralama olmayan menü okunmamalı");
        System.out.println("tamam");
    }
}
