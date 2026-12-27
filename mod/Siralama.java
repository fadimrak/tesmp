package xyz.fadimrak.siralama;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;
import net.minecraft.core.component.DataComponents;
import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.ItemLore;

/**
 * Oyuncu /leaderboard menüsünü kendisi açtığında ekrandaki yazıları oyun klasöründeki siralama.jsonl dosyasına ekler.
 * Yalnızca okur: tıklamaz, komut yazmaz, menü açmaz, sayfa çevirmez, sunucuya ya da internete hiçbir şey göndermez.
 */
public final class Siralama implements ClientModInitializer {
    private final Set<String> yazilan = new HashSet<>();
    private String onceki = "";
    private int tik;

    @Override
    public void onInitializeClient() {
        ClientTickEvents.END_CLIENT_TICK.register(this::bak);
    }

    private void bak(Minecraft mc) {
        if (++tik % 5 != 0) return;
        if (mc.player == null || !(mc.gui.screen() instanceof AbstractContainerScreen<?> ekran)) { onceki = ""; return; }
        JsonObject o = oku(ekran.getMenu().slots.stream().filter(s -> s.container != mc.player.getInventory()).map(Slot::getItem).toList());
        if (o == null) return;
        o.addProperty("baslik", ekran.getTitle().getString());
        String s = o.toString();
        boolean oturdu = s.equals(onceki); // sayfa yarım yüklenmişken yazma: iki okuma aynı olmalı
        onceki = s;
        if (!oturdu || !yazilan.add(s)) return;
        o.addProperty("t", Instant.now().toString());
        Path dosya = mc.gameDirectory.toPath().resolve("siralama.jsonl");
        try {
            Files.writeString(dosya, o + "\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (IOException e) {
            System.err.println("[siralama] yazılamadı: " + e);
        }
    }

    /** Menüdeki eşyalar → { liste, esya: [{ yer, ad, yazi[], oyuncu?, uuid? }] }. Sıralama menüsü değilse null. */
    static JsonObject oku(List<ItemStack> esyalar) {
        String liste = null;
        JsonArray a = new JsonArray();
        for (int i = 0; i < esyalar.size(); i++) {
            ItemStack e = esyalar.get(i);
            if (e.isEmpty()) continue;
            List<String> yazi = e.getOrDefault(DataComponents.LORE, ItemLore.EMPTY).lines().stream().map(c -> c.getString()).toList();
            if (yazi.stream().anyMatch(y -> y.contains("sonraki liste")))
                liste = yazi.stream().filter(y -> y.strip().startsWith("»")).map(y -> y.replace("»", "").strip()).findFirst().orElse("?");
            JsonObject o = new JsonObject();
            o.addProperty("yer", i);
            o.addProperty("ad", e.getHoverName().getString());
            JsonArray l = new JsonArray();
            yazi.forEach(l::add);
            o.add("yazi", l);
            var p = e.get(DataComponents.PROFILE);
            if (p != null) {
                p.name().ifPresent(n -> o.addProperty("oyuncu", n));
                var id = p.partialProfile().id();
                if (id != null) o.addProperty("uuid", id.toString());
            }
            a.add(o);
        }
        if (liste == null) return null;
        JsonObject o = new JsonObject();
        o.addProperty("liste", liste);
        o.add("esya", a);
        return o;
    }
}
