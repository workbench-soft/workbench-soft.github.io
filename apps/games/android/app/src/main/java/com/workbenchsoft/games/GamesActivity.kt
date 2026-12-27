package com.workbenchsoft.games

import android.os.Bundle

class GamesActivity : MainActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(KineticMembership::class.java)
        super.onCreate(savedInstanceState)
    }
}
