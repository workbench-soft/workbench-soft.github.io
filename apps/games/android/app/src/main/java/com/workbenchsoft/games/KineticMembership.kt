package com.workbenchsoft.games

import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.net.URL
import java.util.concurrent.Executors
import javax.net.ssl.HttpsURLConnection
import org.json.JSONObject

@CapacitorPlugin(name = "KineticMembership")
class KineticMembership : Plugin() {
    companion object {
        private val requests = Executors.newSingleThreadExecutor()
        private val credential = Regex("[a-f0-9]{64}")
        private val identifier = Regex("(p-)?[a-f0-9]{24}")
    }

    @PluginMethod
    fun enroll(call: PluginCall) {
        val room = call.getString("room").orEmpty()
        val invite = call.getString("invite")
        if (!identifier.matches(room) || (invite != null && !credential.matches(invite))) {
            call.reject("invalid-room")
            return
        }
        requests.execute {
            try {
                call.resolve(join(room, invite))
            } catch (_: Exception) {
                call.reject("membership-unavailable")
            }
        }
    }

    private fun join(room: String, invite: String?): JSObject {
        val vault = RoomCredentials(context, room)
        val previous = vault.read()
        val kind = if (room.startsWith("p-")) "machine-private" else "machine"
        val path = "/games/ws/$kind/" + room.removePrefix("p-") + "/membership"
        val http = URL("https://games.workbench-soft.com$path").openConnection() as HttpsURLConnection
        try {
            http.instanceFollowRedirects = false
            http.useCaches = false
            http.connectTimeout = 10000
            http.readTimeout = 10000
            http.requestMethod = "POST"
            http.setRequestProperty("Origin", "https://localhost")
            http.setRequestProperty("X-Kinetic-App", "android")
            if (previous != null) http.setRequestProperty("Authorization", "Bearer $previous")
            if (invite != null && previous == null) {
                http.doOutput = true
                http.setRequestProperty("Content-Type", "application/json")
                val body = JSONObject().put("invite", invite).toString()
                http.outputStream.use { it.write(body.toByteArray()) }
            }
            val status = http.responseCode
            val result = JSObject()
            result.put("status", status)
            result.put("quota", http.getHeaderField("x-kinetic-room-failure") == "quota")
            if (status != 200 && status != 201) return result
            val token = previous ?: requireNotNull(http.getHeaderField("x-kinetic-member"))
            require(credential.matches(token))
            if (previous == null) vault.save(token)
            result.put("body", http.inputStream.bufferedReader().use { it.readText() })
            result.put("token", token)
            return result
        } finally {
            http.disconnect()
        }
    }
}
